# IsaacSim Data Integration Guide

This guide explains how to set up and use the real-time IsaacSim data integration system that monitors and processes simulation data from IsaacSim.

## Overview

The system provides:
- **Real-time data monitoring** of IsaacSim output directories
- **Automatic file processing** for various data formats (JSONL, JSON, CSV, NPY, ROS bags, USD)
- **Data caching and visualization** through the web interface
- **Configurable working directories** for different data types

## Quick Start

### 1. Setup Working Directory

**Windows (Command Prompt):**
```cmd
setup-isaacsim-data.bat
```

**Windows (PowerShell):**
```powershell
.\setup-isaacsim-data.ps1
```

**Linux/Mac:**
```bash
# Create directories manually
mkdir -p isaacsim_data telemetry scenarios recordings

# Set environment variables
export ISAAC_SIM_DATA_DIR=./isaacsim_data
export TELEMETRY_DATA_DIR=./telemetry
export SCENARIO_DATA_DIR=./scenarios
export RECORDING_DATA_DIR=./recordings
```

### 2. Start the System

1. **Start the backend:**
   ```bash
   # Windows
   start-backend.bat
   
   # Linux/Mac
   ./start-backend.sh
   ```

2. **Start the frontend:**
   ```bash
   # Windows
   start-dev.bat
   
   # Linux/Mac
   npm run dev
   ```

3. **Open the application:**
   - Navigate to `http://localhost:8080`
   - Go to the Dashboard
   - Find the "Real-Time Data Monitoring" section

## Directory Structure

```
WebTests/
├── isaacsim_data/          # IsaacSim output data (monitored)
├── telemetry/              # Telemetry data storage
├── scenarios/              # Scenario files
├── recordings/             # Recording files
└── backend/
    ├── services/
    │   └── data_monitor_service.py  # Data monitoring service
    └── config.py           # Configuration management
```

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `ISAAC_SIM_DATA_DIR` | `./isaacsim_data` | Directory for IsaacSim output data |
| `TELEMETRY_DATA_DIR` | `./telemetry` | Directory for telemetry data |
| `SCENARIO_DATA_DIR` | `./scenarios` | Directory for scenario files |
| `RECORDING_DATA_DIR` | `./recordings` | Directory for recording files |

### Settings File

The system uses `backend/settings.json` for persistent configuration:

```json
{
  "isaac_sim_data_dir": "./isaacsim_data",
  "telemetry_data_dir": "./telemetry",
  "scenario_data_dir": "./scenarios",
  "recording_data_dir": "./recordings",
  "auto_monitor_data": true,
  "data_retention_days": 30,
  "max_file_size_mb": 1000
}
```

## Data Monitor Features

### 1. Overview Tab
- **Monitoring Status**: Shows if file monitoring is active
- **Statistics**: Files processed, data points, cache types
- **Directory Information**: Path, file count, total size
- **Control Buttons**: Start/stop monitoring

### 2. Data Cache Tab
- **Data Type Selection**: Choose from available data types
- **Real-time Data Display**: View cached data records
- **Data Count**: Number of records per data type

### 3. Files Tab
- **Processing Statistics**: Files processed vs skipped
- **Cache Information**: Record counts per data type
- **System Status**: Monitoring start time and activity

### 4. Settings Tab
- **Directory Configuration**: Current data directory paths
- **System Information**: Configuration details

## Supported File Formats

The system automatically processes these file types:

| Format | Extension | Description |
|--------|-----------|-------------|
| JSON Lines | `.jsonl` | Line-delimited JSON data |
| JSON | `.json` | Structured JSON data |
| CSV | `.csv` | Comma-separated values |
| NumPy | `.npy` | NumPy array data |
| ROS Bag | `.bag` | ROS bag files |
| USD | `.usd`, `.usda`, `.usdc` | Universal Scene Description |

## API Endpoints

### Data Monitor API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/data-monitor/summary` | GET | Get monitoring system summary |
| `/api/data-monitor/data-types` | GET | Get available data types |
| `/api/data-monitor/data/{type}` | GET | Get cached data for type |
| `/api/data-monitor/start` | POST | Start data monitoring |
| `/api/data-monitor/stop` | POST | Stop data monitoring |
| `/api/data-monitor/directory` | GET | Get directory information |

### Example Usage

```bash
# Get monitoring summary
curl http://localhost:8080/api/data-monitor/summary

# Get available data types
curl http://localhost:8080/api/data-monitor/data-types

# Get cached data for a specific type
curl http://localhost:8080/api/data-monitor/data/lidar_front_point_cloud

# Start monitoring
curl -X POST http://localhost:8080/api/data-monitor/start
```

## IsaacSim Integration

### 1. Configure IsaacSim Output

In your IsaacSim simulation, configure the output directory to point to the monitored directory:

```python
# In IsaacSim Python script
import os

# Set output directory to monitored location
output_dir = os.path.join(os.getcwd(), "isaacsim_data")
os.makedirs(output_dir, exist_ok=True)

# Example: Save sensor data
import json
import time

def save_sensor_data(sensor_id, data):
    timestamp = int(time.time() * 1000)
    filename = f"telemetry_data_{sensor_id}_{time.strftime('%Y%m%d')}.jsonl"
    filepath = os.path.join(output_dir, filename)
    
    with open(filepath, 'a') as f:
        record = {
            "sensor_id": sensor_id,
            "timestamp": timestamp,
            "data_type": "point_cloud",
            "values": data,
            "quality_score": 0.95,
            "metadata": {
                "frequency": 10.0,
                "parameters": {"range": 100.0}
            }
        }
        f.write(json.dumps(record) + "\n")
```

### 2. Real-time Data Streaming

The system automatically detects new files and processes them in real-time:

1. **File Detection**: Uses file system monitoring (watchdog)
2. **Data Processing**: Parses files based on extension
3. **Caching**: Stores processed data in memory cache
4. **Visualization**: Updates web interface automatically

### 3. Data Format Requirements

For automatic processing, data should include:

```json
{
  "sensor_id": "lidar_front",
  "timestamp": 1640995200000,
  "data_type": "point_cloud",
  "values": {
    "points": [[x1, y1, z1], [x2, y2, z2], ...],
    "intensities": [i1, i2, ...],
    "num_points": 1000
  },
  "quality_score": 0.95,
  "metadata": {
    "frequency": 10.0,
    "parameters": {"range": 100.0}
  }
}
```

## Troubleshooting

### Common Issues

1. **"Directory not found" error**
   - Run the setup script to create directories
   - Check environment variables are set correctly

2. **"Monitoring inactive" status**
   - Check if the backend is running
   - Verify file permissions on monitored directories
   - Check backend logs for errors

3. **No data appearing**
   - Ensure IsaacSim is writing to the correct directory
   - Check file format matches supported types
   - Verify data structure includes required fields

4. **Performance issues**
   - Reduce file size or frequency
   - Increase cache limits in settings
   - Monitor system resources

### Debug Mode

Enable debug logging in the backend:

```bash
export LOG_LEVEL=DEBUG
```

### Manual Testing

Test the system with sample data:

```bash
# Create test data
echo '{"sensor_id":"test","timestamp":1640995200000,"data_type":"test","values":{"test":1}}' > isaacsim_data/test.jsonl
```

## Advanced Configuration

### Custom File Processors

Add custom file processors in `backend/services/data_monitor_service.py`:

```python
async def _process_custom_file(self, file_path: Path):
    """Process custom file format"""
    # Add your custom processing logic here
    pass

# Register in __init__
self.file_processors[".custom"] = self._process_custom_file
```

### Data Retention

Configure data retention in settings:

```json
{
  "data_retention_days": 30,
  "max_file_size_mb": 1000,
  "auto_cleanup": true
}
```

### Performance Tuning

Adjust cache sizes and monitoring frequency:

```json
{
  "max_buffer_size": 10000,
  "cache_limit": 1000,
  "monitor_interval": 1.0
}
```

## Integration with Existing Telemetry

The data monitor integrates with the existing telemetry system:

- **Shared Configuration**: Uses same directory structure
- **Data Compatibility**: Processes existing telemetry files
- **Unified Interface**: Single dashboard for all data
- **Backward Compatibility**: Works with existing data

## Next Steps

1. **Configure IsaacSim**: Set up IsaacSim to output to the monitored directory
2. **Test Data Flow**: Verify data appears in the web interface
3. **Customize Processing**: Add custom file processors if needed
4. **Scale Up**: Adjust settings for production use

For more information, see the main README and system architecture documentation. 