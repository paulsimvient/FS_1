import asyncio
import json
import time
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Callable, Union, Awaitable, Any
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
import aiofiles
import logging

logger = logging.getLogger(__name__)

class TelemetryFileHandler(FileSystemEventHandler):
    def __init__(self, callback: Callable[[str, dict], Awaitable[None]]):
        self.callback = callback
        self.processed_files = set()

    def on_created(self, event):
        if not event.is_directory:
            asyncio.create_task(self.process_new_file(str(event.src_path)))

    def on_modified(self, event):
        if not event.is_directory:
            asyncio.create_task(self.process_new_file(str(event.src_path)))

    async def process_new_file(self, file_path: str):
        """Process a new or modified telemetry file"""
        try:
            filename = Path(file_path).name
            if filename.startswith('telemetry_data_') and filename.endswith('.jsonl'):
                # Extract sensor type from filename
                sensor_type = filename.replace('telemetry_data_', '').replace('.jsonl', '')
                if '_' in sensor_type:
                    sensor_type = sensor_type.rsplit('_', 1)[0]
                
                logger.info(f"Processing new telemetry file: {filename} for sensor: {sensor_type}")
                await self.read_and_stream_file(file_path, sensor_type)
                self.processed_files.add(file_path)
        except Exception as e:
            logger.error(f"Error processing new file {file_path}: {e}")

    async def read_and_stream_file(self, file_path: str, sensor_type: str):
        """Read an entire file and stream its data in chunks"""
        chunk_size = 100  # Number of lines per chunk
        try:
            async with aiofiles.open(file_path, 'r') as f:
                lines_buffer = []
                async for line in f:
                    lines_buffer.append(line)
                    if len(lines_buffer) >= chunk_size:
                        for l in lines_buffer:
                            try:
                                data = json.loads(l.strip())
                                await self.callback(sensor_type, data)
                            except json.JSONDecodeError as e:
                                logger.warning(f"Invalid JSON in {file_path}: {e}")
                                continue
                        lines_buffer = []
                        await asyncio.sleep(0.01)  # Small delay to prevent overwhelming
                # Process any remaining lines
                if lines_buffer:
                    for l in lines_buffer:
                        try:
                            data = json.loads(l.strip())
                            await self.callback(sensor_type, data)
                        except json.JSONDecodeError as e:
                            logger.warning(f"Invalid JSON in {file_path}: {e}")
                            continue
        except Exception as e:
            logger.error(f"Error reading file {file_path}: {e}")

class TelemetryFileWatcher:
    def __init__(self, telemetry_dir: str = "public/telemetry"):
        self.telemetry_dir = Path(telemetry_dir)
        self.observer = None
        self.file_handler = None
        self.subscribers: Dict[str, List[Callable]] = {}
        self.running = False
        self.file_positions: Dict[str, int] = {}
        self.sensor_mapping = {
            'lidar_front': 'LiDAR Front',
            'camera_rgb': 'RGB Camera',
            'radar_front': 'Radar Front', 
            'gps': 'GPS',
            'imu': 'IMU'
        }
    
    async def start(self):
        """Start watching the telemetry directory"""
        if self.running:
            return
        
        self.running = True
        
        # Create directory if it doesn't exist
        self.telemetry_dir.mkdir(parents=True, exist_ok=True)
        
        # Initialize file positions for existing files
        await self.initialize_file_positions()
        
        # Start file watcher
        self.file_handler = TelemetryFileHandler(self.on_new_data)
        self.observer = Observer()
        self.observer.schedule(self.file_handler, str(self.telemetry_dir), recursive=False)
        self.observer.start()
        
        # Start background task to monitor existing files
        asyncio.create_task(self.monitor_existing_files())
        
        logger.info(f"Started telemetry file watcher for directory: {self.telemetry_dir}")
    
    async def stop(self):
        """Stop watching the telemetry directory"""
        self.running = False
        
        if self.observer:
            self.observer.stop()
            self.observer.join()
        
        logger.info("Stopped telemetry file watcher")
    
    async def initialize_file_positions(self):
        """Initialize file positions for existing JSONL files"""
        for file_path in self.telemetry_dir.glob("telemetry_data_*.jsonl"):
            try:
                # Count lines to get file size
                line_count = 0
                async with aiofiles.open(file_path, 'r') as f:
                    async for _ in f:
                        line_count += 1
                
                self.file_positions[str(file_path)] = line_count
                logger.info(f"Initialized file position for {file_path.name}: {line_count} lines")
            except Exception as e:
                logger.error(f"Error initializing file position for {file_path}: {e}")
    
    async def monitor_existing_files(self):
        """Monitor existing files for new data"""
        while self.running:
            try:
                for file_path in self.telemetry_dir.glob("telemetry_data_*.jsonl"):
                    await self.check_file_for_updates(file_path)
                
                await asyncio.sleep(1)  # Check every second
            except Exception as e:
                logger.error(f"Error monitoring existing files: {e}")
                await asyncio.sleep(5)
    
    async def check_file_for_updates(self, file_path: Path):
        """Check if a file has new data and stream it"""
        try:
            # Count current lines
            line_count = 0
            async with aiofiles.open(file_path, 'r') as f:
                async for _ in f:
                    line_count += 1
            
            file_path_str = str(file_path)
            last_position = self.file_positions.get(file_path_str, 0)
            
            if line_count > last_position:
                # Extract sensor type from filename
                filename = file_path.name
                sensor_type = filename.replace('telemetry_data_', '').replace('.jsonl', '')
                if '_' in sensor_type:
                    sensor_type = sensor_type.rsplit('_', 1)[0]
                
                # Read and stream new lines
                await self.read_new_lines(file_path, last_position, line_count, sensor_type)
                self.file_positions[file_path_str] = line_count
                
        except Exception as e:
            logger.error(f"Error checking file updates for {file_path}: {e}")
    
    async def read_new_lines(self, file_path: Path, start_line: int, end_line: int, sensor_type: str):
        """Read new lines from a file and stream them"""
        try:
            async with aiofiles.open(file_path, 'r') as f:
                lines = await f.readlines()
                
                # Read only new lines
                new_lines = lines[start_line:end_line]
                
                for line in new_lines:
                    try:
                        data = json.loads(line.strip())
                        await self.on_new_data(sensor_type, data)
                    except json.JSONDecodeError as e:
                        logger.warning(f"Invalid JSON in {file_path.name}: {e}")
                        continue
                        
        except Exception as e:
            logger.error(f"Error reading new lines from {file_path}: {e}")
    
    async def on_new_data(self, sensor_type: str, data: dict):
        """Handle new telemetry data"""
        # Add metadata
        telemetry_data = {
            "sensor_id": sensor_type,
            "sensor_name": self.sensor_mapping.get(sensor_type, sensor_type),
            "timestamp": time.time(),
            "data": data,
            "data_type": self.get_data_type(sensor_type),
            "quality_score": 0.95,  # Default quality score
            "metadata": {
                "source": "file",
                "file_timestamp": datetime.now().isoformat()
            }
        }
        
        # Notify subscribers
        await self.notify_subscribers(sensor_type, telemetry_data)
        
        # Also notify general subscribers
        await self.notify_subscribers("all", telemetry_data)
    
    def get_data_type(self, sensor_type: str) -> str:
        """Get data type based on sensor type"""
        data_type_mapping = {
            'lidar_front': 'point_cloud',
            'camera_rgb': 'image',
            'radar_front': 'detection',
            'gps': 'position',
            'imu': 'orientation'
        }
        return data_type_mapping.get(sensor_type, 'unknown')
    
    def subscribe(self, sensor_type: str, callback: Callable):
        """Subscribe to telemetry data for a specific sensor type"""
        if sensor_type not in self.subscribers:
            self.subscribers[sensor_type] = []
        self.subscribers[sensor_type].append(callback)
        logger.info(f"Added subscriber for sensor type: {sensor_type}")
    
    def unsubscribe(self, sensor_type: str, callback: Callable):
        """Unsubscribe from telemetry data"""
        if sensor_type in self.subscribers and callback in self.subscribers[sensor_type]:
            self.subscribers[sensor_type].remove(callback)
            logger.info(f"Removed subscriber for sensor type: {sensor_type}")
    
    async def notify_subscribers(self, sensor_type: str, data: dict):
        """Notify all subscribers of new data"""
        if sensor_type in self.subscribers:
            for callback in self.subscribers[sensor_type]:
                try:
                    await callback(data)
                except Exception as e:
                    logger.error(f"Error notifying subscriber for {sensor_type}: {e}")
    
    def get_available_sensors(self) -> List[str]:
        """Get list of available sensor types from files"""
        sensors = set()
        for file_path in self.telemetry_dir.glob("telemetry_data_*.jsonl"):
            filename = file_path.name
            sensor_type = filename.replace('telemetry_data_', '').replace('.jsonl', '')
            if '_' in sensor_type:
                sensor_type = sensor_type.rsplit('_', 1)[0]
            sensors.add(sensor_type)
        return list(sensors)
    
    def get_file_stats(self) -> Dict[str, Any]:
        """Get statistics about telemetry files"""
        stats = {
            "total_files": 0,
            "total_size_bytes": 0,
            "sensor_files": {},
            "last_modified": None
        }
        # Support multiple extensions, any filename
        extensions = [".jsonl", ".json", ".csv", ".npy"]
        from pathlib import Path
        for ext in extensions:
            for file_path in self.telemetry_dir.glob(f"*{ext}"):
                try:
                    filename = file_path.name
                    # Use filename without extension as sensor_type
                    sensor_type = filename[:-(len(ext))]
                    file_size = file_path.stat().st_size
                    file_modified = datetime.fromtimestamp(file_path.stat().st_mtime)
                    stats["total_files"] += 1
                    stats["total_size_bytes"] += file_size
                    if stats["last_modified"] is None or file_modified > stats["last_modified"]:
                        stats["last_modified"] = file_modified
                    if sensor_type not in stats["sensor_files"]:
                        stats["sensor_files"][sensor_type] = {
                            "count": 0,
                            "total_size_bytes": 0,
                            "files": []
                        }
                    stats["sensor_files"][sensor_type]["count"] += 1
                    stats["sensor_files"][sensor_type]["total_size_bytes"] += file_size
                    stats["sensor_files"][sensor_type]["files"].append({
                        "name": filename,
                        "size_bytes": file_size,
                        "modified": file_modified.isoformat()
                    })
                except Exception as e:
                    logger.error(f"Error getting stats for {file_path}: {e}")
        if stats["last_modified"]:
            stats["last_modified"] = stats["last_modified"].isoformat()
        return stats 