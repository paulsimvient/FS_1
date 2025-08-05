# Real-time Telemetry Integration

This document explains the new real-time telemetry integration that connects your frontend to live telemetry data from IsaacSim JSONL files.

## 🚀 Features

### Backend Features
- **File Watcher Service**: Monitors the `telemetry/` directory for new JSONL files
- **Real-time Streaming**: Streams telemetry data via WebSocket to connected clients
- **Sensor Detection**: Automatically detects sensor types from filenames (lidar_front, camera_rgb, radar_front, gps, imu)
- **File Statistics**: Provides detailed statistics about telemetry files
- **Data Quality Metrics**: Tracks data quality scores for each sensor

### Frontend Features
- **Real-time Dashboard**: Live telemetry data display with auto-scrolling
- **Sensor Management**: Individual sensor subscription/unsubscription
- **Data Visualization**: Color-coded sensor data with quality indicators
- **File Monitoring**: View telemetry file statistics and status
- **Settings Panel**: Configure data retention and display options

## 📁 File Structure

```
telemetry/
├── telemetry_data_lidar_front_20250705.jsonl    # LiDAR sensor data
├── telemetry_data_camera_rgb_20250705.jsonl     # RGB camera data
├── telemetry_data_radar_front_20250705.jsonl    # Radar sensor data
├── telemetry_data_gps_20250705.jsonl            # GPS position data
├── telemetry_data_imu_20250705.jsonl            # IMU orientation data
└── redis_stream_consumer.py                     # Existing Redis consumer
```

## 🔧 Setup Instructions

### 1. Backend Setup

The backend automatically starts the telemetry file watcher when the application starts. No additional configuration is required.

**Dependencies**: The `watchdog` library is already included in `backend/requirements.txt`.

### 2. Frontend Setup

The telemetry stream component is automatically available at `/telemetry-stream` route.

### 3. Testing the Integration

Run the test script to verify everything is working:

```bash
python test_telemetry_integration.py
```

## 🌐 API Endpoints

### Telemetry File Watcher Endpoints

- `GET /api/telemetry/files/available-sensors` - Get list of available sensor types
- `GET /api/telemetry/files/stats` - Get telemetry file statistics
- `POST /api/telemetry/files/start-watching` - Start file watching
- `POST /api/telemetry/files/stop-watching` - Stop file watching

### WebSocket Messages

**Subscribe to sensor data:**
```json
{
  "type": "subscribe_telemetry",
  "sensor_id": "gps"
}
```

**Unsubscribe from sensor data:**
```json
{
  "type": "unsubscribe_telemetry",
  "sensor_id": "gps"
}
```

**Received telemetry data:**
```json
{
  "type": "telemetry_data",
  "sensor_id": "gps",
  "data": {
    "sensor_id": "gps",
    "sensor_name": "GPS",
    "timestamp": 1703123456.789,
    "data": { /* actual sensor data */ },
    "data_type": "position",
    "quality_score": 0.95,
    "metadata": {
      "source": "file",
      "file_timestamp": "2025-01-07T12:34:56"
    }
  }
}
```

## 🎯 Usage Guide

### 1. Accessing the Telemetry Stream

1. Start your backend: `cd backend && python main.py`
2. Start your frontend: `npm run dev`
3. Navigate to: `http://localhost:3001/telemetry-stream`

### 2. Understanding the Interface

The telemetry stream page has four tabs:

- **Data Stream**: Live telemetry data table with real-time updates
- **Sensors**: Individual sensor status and statistics
- **Files**: Telemetry file information and statistics
- **Settings**: Configuration options for data retention and display

### 3. Sensor Data Types

| Sensor | Data Type | Description |
|--------|-----------|-------------|
| `lidar_front` | `point_cloud` | 3D point cloud data |
| `camera_rgb` | `image` | RGB camera images |
| `radar_front` | `detection` | Radar detection data |
| `gps` | `position` | GPS position coordinates |
| `imu` | `orientation` | IMU orientation data |

### 4. Data Quality Indicators

- **Green (90%+)**: High quality data
- **Yellow (70-89%)**: Medium quality data
- **Red (<70%)**: Low quality data

## 🔄 How It Works

### 1. File Monitoring
The `TelemetryFileWatcher` service:
- Monitors the `telemetry/` directory for JSONL files
- Detects new files and file modifications
- Extracts sensor type from filename patterns
- Reads and parses JSONL data line by line

### 2. Data Processing
For each line in the JSONL files:
- Parses JSON data
- Adds metadata (timestamp, sensor info, quality score)
- Routes data to appropriate subscribers

### 3. Real-time Streaming
- WebSocket connections receive telemetry data
- Frontend components update in real-time
- Data is displayed in organized tables and charts

### 4. Performance Optimization
- Only keeps the last N data points in memory (configurable)
- Efficient file reading with position tracking
- Automatic cleanup of old data

## 🛠️ Customization

### Adding New Sensor Types

1. Add the sensor mapping in `backend/services/telemetry_file_watcher.py`:
```python
self.sensor_mapping = {
    'lidar_front': 'LiDAR Front',
    'camera_rgb': 'RGB Camera',
    'radar_front': 'Radar Front', 
    'gps': 'GPS',
    'imu': 'IMU',
    'new_sensor': 'New Sensor Name'  # Add your sensor
}
```

2. Add data type mapping:
```python
data_type_mapping = {
    'lidar_front': 'point_cloud',
    'camera_rgb': 'image',
    'radar_front': 'detection',
    'gps': 'position',
    'imu': 'orientation',
    'new_sensor': 'new_data_type'  # Add your data type
}
```

### Modifying Data Processing

Edit the `on_new_data` method in `TelemetryFileWatcher` to add custom processing logic.

### Frontend Customization

The `TelemetryStream` component can be customized by:
- Modifying the sensor icons and colors
- Adding new data visualization components
- Customizing the data table columns

## 🐛 Troubleshooting

### Common Issues

1. **No data appearing**
   - Check that JSONL files exist in the `telemetry/` directory
   - Verify file naming convention: `telemetry_data_{sensor_type}_{date}.jsonl`
   - Check backend logs for file watcher errors

2. **WebSocket connection issues**
   - Ensure backend is running on port 8080
   - Check CORS settings in backend
   - Verify WebSocket endpoint is accessible

3. **Performance issues**
   - Reduce `maxDataPoints` in frontend settings
   - Check file sizes and reading performance
   - Monitor memory usage

### Debug Commands

```bash
# Test API endpoints
curl http://localhost:8080/api/telemetry/files/available-sensors

# Test WebSocket connection
python test_telemetry_integration.py

# Check backend logs
tail -f backend/logs/app.log
```

## 📈 Performance Considerations

- **Memory Usage**: Each data point is kept in memory, limit with `maxDataPoints`
- **File Reading**: Large JSONL files are read efficiently with position tracking
- **WebSocket**: Multiple clients can subscribe to the same sensor data
- **File Watching**: Uses `watchdog` library for efficient file system monitoring

## 🔮 Future Enhancements

Potential improvements:
- Data compression for large datasets
- Historical data playback
- Advanced filtering and search
- Data export functionality
- Integration with external databases
- Real-time data visualization charts

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review backend logs for error messages
3. Run the test script to verify functionality
4. Check file permissions and directory access

---

**Note**: This integration provides a foundation for real-time telemetry monitoring. The system is designed to be extensible and can be customized for specific use cases. 