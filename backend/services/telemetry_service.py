import asyncio
import json
import logging
import time
from typing import Dict, List, Optional, Any, Callable
from datetime import datetime, timedelta
import aiofiles
from collections import deque
import numpy as np
from dataclasses import dataclass, asdict

logger = logging.getLogger(__name__)

@dataclass
class SensorData:
    sensor_id: str
    timestamp: float
    data_type: str
    values: Dict[str, Any]
    quality_score: float
    metadata: Dict[str, Any]

@dataclass
class TelemetryConfig:
    sensor_id: str
    data_type: str
    frequency: float  # Hz
    enabled: bool
    parameters: Dict[str, Any]

class TelemetryService:
    def __init__(self):
        self.sensors: Dict[str, TelemetryConfig] = {}
        self.data_streams: Dict[str, deque] = {}
        self.subscribers: Dict[str, List[Callable]] = {}
        self.storage_enabled = True
        self.max_buffer_size = 10000
        self.data_quality_threshold = 0.8
        
        # Initialize default sensors
        self._initialize_default_sensors()
    
    def _initialize_default_sensors(self):
        """Initialize default sensor configurations"""
        default_sensors = {
            "lidar_front": TelemetryConfig(
                sensor_id="lidar_front",
                data_type="point_cloud",
                frequency=10.0,
                enabled=True,
                parameters={
                    "range": 100.0,
                    "resolution": 0.1,
                    "field_of_view": 360.0,
                    "max_points": 10000
                }
            ),
            "camera_rgb": TelemetryConfig(
                sensor_id="camera_rgb",
                data_type="image",
                frequency=30.0,
                enabled=True,
                parameters={
                    "resolution": [1920, 1080],
                    "format": "RGB",
                    "compression": "JPEG"
                }
            ),
            "radar_front": TelemetryConfig(
                sensor_id="radar_front",
                data_type="detection",
                frequency=20.0,
                enabled=True,
                parameters={
                    "range": 200.0,
                    "angular_resolution": 1.0,
                    "velocity_range": [-50, 50]
                }
            ),
            "gps": TelemetryConfig(
                sensor_id="gps",
                data_type="position",
                frequency=1.0,
                enabled=True,
                parameters={
                    "accuracy": 2.0,
                    "satellites_min": 4
                }
            ),
            "imu": TelemetryConfig(
                sensor_id="imu",
                data_type="orientation",
                frequency=100.0,
                enabled=True,
                parameters={
                    "accelerometer_range": [-16, 16],
                    "gyroscope_range": [-2000, 2000],
                    "magnetometer_range": [-4900, 4900]
                }
            )
        }
        
        for sensor_id, config in default_sensors.items():
            self.add_sensor(config)
    
    def add_sensor(self, config: TelemetryConfig):
        """Add a new sensor configuration"""
        self.sensors[config.sensor_id] = config
        self.data_streams[config.sensor_id] = deque(maxlen=self.max_buffer_size)
        self.subscribers[config.sensor_id] = []
        logger.info(f"Added sensor: {config.sensor_id}")
    
    def remove_sensor(self, sensor_id: str):
        """Remove a sensor configuration"""
        if sensor_id in self.sensors:
            del self.sensors[sensor_id]
            del self.data_streams[sensor_id]
            del self.subscribers[sensor_id]
            logger.info(f"Removed sensor: {sensor_id}")
    
    def configure_sensor(self, sensor_id: str, **kwargs):
        """Configure an existing sensor"""
        if sensor_id in self.sensors:
            config = self.sensors[sensor_id]
            for key, value in kwargs.items():
                if hasattr(config, key):
                    setattr(config, key, value)
            logger.info(f"Configured sensor {sensor_id}: {kwargs}")
    
    def subscribe_to_sensor(self, sensor_id: str, callback: Callable):
        """Subscribe to sensor data updates"""
        if sensor_id in self.subscribers:
            self.subscribers[sensor_id].append(callback)
            logger.info(f"Added subscriber to sensor {sensor_id}")
    
    def unsubscribe_from_sensor(self, sensor_id: str, callback: Callable):
        """Unsubscribe from sensor data updates"""
        if sensor_id in self.subscribers and callback in self.subscribers[sensor_id]:
            self.subscribers[sensor_id].remove(callback)
            logger.info(f"Removed subscriber from sensor {sensor_id}")
    
    async def start_sensor_stream(self, sensor_id: str):
        """Start streaming data from a sensor"""
        if sensor_id not in self.sensors:
            logger.error(f"Sensor {sensor_id} not found")
            return
        
        config = self.sensors[sensor_id]
        if not config.enabled:
            logger.warning(f"Sensor {sensor_id} is disabled")
            return
        
        logger.info(f"Starting sensor stream: {sensor_id}")
        
        # Start the sensor data generation task
        asyncio.create_task(self._generate_sensor_data(sensor_id))
    
    async def stop_sensor_stream(self, sensor_id: str):
        """Stop streaming data from a sensor"""
        logger.info(f"Stopping sensor stream: {sensor_id}")
        # In a real implementation, you would signal the sensor to stop
    
    async def _generate_sensor_data(self, sensor_id: str):
        """Generate mock sensor data for testing"""
        config = self.sensors[sensor_id]
        interval = 1.0 / config.frequency
        
        while config.enabled:
            try:
                # Generate mock data based on sensor type
                sensor_data = await self._generate_mock_data(sensor_id, config)
                
                # Store data
                self.data_streams[sensor_id].append(sensor_data)
                
                # Notify subscribers
                await self._notify_subscribers(sensor_id, sensor_data)
                
                # Store to file if enabled
                if self.storage_enabled:
                    await self._store_data(sensor_data)
                
                await asyncio.sleep(interval)
                
            except Exception as e:
                logger.error(f"Error generating data for sensor {sensor_id}: {e}")
                await asyncio.sleep(interval)
    
    async def _generate_mock_data(self, sensor_id: str, config: TelemetryConfig) -> SensorData:
        """Generate mock sensor data for testing purposes"""
        timestamp = time.time()
        
        if config.data_type == "point_cloud":
            # Generate mock LiDAR point cloud
            num_points = min(config.parameters.get("max_points", 1000), 1000)
            points = np.random.rand(num_points, 3) * config.parameters.get("range", 100.0)
            intensities = np.random.rand(num_points)
            
            values = {
                "points": points.tolist(),
                "intensities": intensities.tolist(),
                "num_points": num_points
            }
            
        elif config.data_type == "image":
            # Generate mock camera image metadata
            resolution = config.parameters.get("resolution", [1920, 1080])
            values = {
                "width": resolution[0],
                "height": resolution[1],
                "format": config.parameters.get("format", "RGB"),
                "timestamp": timestamp,
                "image_data": f"mock_image_{sensor_id}_{timestamp}"  # In real implementation, this would be actual image data
            }
            
        elif config.data_type == "detection":
            # Generate mock radar detections
            num_detections = np.random.randint(0, 10)
            detections = []
            
            for i in range(num_detections):
                detection = {
                    "id": i,
                    "range": np.random.uniform(0, config.parameters.get("range", 200.0)),
                    "azimuth": np.random.uniform(-45, 45),
                    "velocity": np.random.uniform(*config.parameters.get("velocity_range", [-50, 50])),
                    "rcs": np.random.uniform(-20, 10)  # Radar cross-section in dBsm
                }
                detections.append(detection)
            
            values = {
                "detections": detections,
                "num_detections": num_detections
            }
            
        elif config.data_type == "position":
            # Generate mock GPS data
            base_lat = 40.7128  # New York coordinates
            base_lon = -74.0060
            noise = 0.0001  # Small random variation
            
            values = {
                "latitude": base_lat + np.random.normal(0, noise),
                "longitude": base_lon + np.random.normal(0, noise),
                "altitude": np.random.uniform(0, 100),
                "accuracy": config.parameters.get("accuracy", 2.0),
                "satellites": np.random.randint(4, 12)
            }
            
        elif config.data_type == "orientation":
            # Generate mock IMU data
            accel_range = config.parameters.get("accelerometer_range", [-16, 16])
            gyro_range = config.parameters.get("gyroscope_range", [-2000, 2000])
            mag_range = config.parameters.get("magnetometer_range", [-4900, 4900])
            
            values = {
                "accelerometer": {
                    "x": np.random.uniform(*accel_range),
                    "y": np.random.uniform(*accel_range),
                    "z": np.random.uniform(*accel_range)
                },
                "gyroscope": {
                    "x": np.random.uniform(*gyro_range),
                    "y": np.random.uniform(*gyro_range),
                    "z": np.random.uniform(*gyro_range)
                },
                "magnetometer": {
                    "x": np.random.uniform(*mag_range),
                    "y": np.random.uniform(*mag_range),
                    "z": np.random.uniform(*mag_range)
                },
                "temperature": np.random.uniform(20, 30)
            }
            
        else:
            # Generic data
            values = {"value": np.random.rand()}
        
        # Calculate quality score (simplified)
        quality_score = np.random.uniform(0.7, 1.0)
        
        return SensorData(
            sensor_id=sensor_id,
            timestamp=timestamp,
            data_type=config.data_type,
            values=values,
            quality_score=quality_score,
            metadata={
                "frequency": config.frequency,
                "parameters": config.parameters
            }
        )
    
    async def _notify_subscribers(self, sensor_id: str, data: SensorData):
        """Notify all subscribers of new sensor data"""
        if sensor_id in self.subscribers:
            for callback in self.subscribers[sensor_id]:
                try:
                    await callback(data)
                except Exception as e:
                    logger.error(f"Error in subscriber callback for sensor {sensor_id}: {e}")
    
    async def _store_data(self, data: SensorData):
        """Store sensor data to file"""
        try:
            timestamp_str = datetime.fromtimestamp(data.timestamp).strftime("%Y%m%d")
            filename = f"telemetry_data_{data.sensor_id}_{timestamp_str}.jsonl"
            
            async with aiofiles.open(f"telemetry/{filename}", "a") as f:
                await f.write(json.dumps(asdict(data)) + "\n")
                
        except Exception as e:
            logger.error(f"Error storing telemetry data: {e}")
    
    def get_sensor_data(self, sensor_id: str, limit: int = 100) -> List[SensorData]:
        """Get recent sensor data"""
        if sensor_id in self.data_streams:
            return list(self.data_streams[sensor_id])[-limit:]
        return []
    
    def get_sensor_status(self, sensor_id: str) -> Dict[str, Any]:
        """Get sensor status and statistics"""
        if sensor_id not in self.sensors:
            return {"error": "Sensor not found"}
        
        config = self.sensors[sensor_id]
        data_count = len(self.data_streams.get(sensor_id, []))
        
        return {
            "sensor_id": sensor_id,
            "enabled": config.enabled,
            "data_type": config.data_type,
            "frequency": config.frequency,
            "data_count": data_count,
            "subscribers": len(self.subscribers.get(sensor_id, [])),
            "last_update": datetime.now().isoformat()
        }
    
    def get_all_sensor_status(self) -> Dict[str, Dict[str, Any]]:
        """Get status of all sensors"""
        return {sensor_id: self.get_sensor_status(sensor_id) for sensor_id in self.sensors}
    
    async def get_telemetry_summary(self) -> Dict[str, Any]:
        """Get telemetry system summary"""
        total_data_points = sum(len(stream) for stream in self.data_streams.values())
        active_sensors = sum(1 for config in self.sensors.values() if config.enabled)
        
        return {
            "total_sensors": len(self.sensors),
            "active_sensors": active_sensors,
            "total_data_points": total_data_points,
            "storage_enabled": self.storage_enabled,
            "timestamp": datetime.now().isoformat()
        }
    
    async def cleanup(self):
        """Cleanup telemetry service"""
        logger.info("Cleaning up telemetry service...")
        # Stop all sensor streams
        for sensor_id in self.sensors:
            await self.stop_sensor_stream(sensor_id)
        logger.info("Telemetry service cleaned up") 