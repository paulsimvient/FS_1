import asyncio
import json
import logging
import time
from typing import Dict, List, Optional, Any, Callable
from datetime import datetime, timedelta
from pathlib import Path
import aiofiles
import aiofiles.os
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
import threading
from collections import defaultdict

from backend.config import get_data_directory, load_settings, save_settings

logger = logging.getLogger(__name__)

class DataFileHandler(FileSystemEventHandler):
    """Handles file system events for data monitoring"""
    
    def __init__(self, callback: Callable[[str, str], None]):
        self.callback = callback
        self.processed_files = set()
    
    def on_created(self, event):
        if not event.is_directory:
            file_path = event.src_path
            if file_path not in self.processed_files:
                self.processed_files.add(file_path)
                # Run callback in a separate thread to avoid blocking
                threading.Thread(target=self.callback, args=(file_path, "created")).start()
    
    def on_modified(self, event):
        if not event.is_directory:
            file_path = event.src_path
            if file_path not in self.processed_files:
                self.processed_files.add(file_path)
                threading.Thread(target=self.callback, args=(file_path, "modified")).start()

class DataMonitorService:
    """Monitors IsaacSim data directory for new files and processes them"""
    
    def __init__(self):
        self.observer: Optional[Observer] = None
        self.is_monitoring = False
        self.data_directory = get_data_directory("isaac_sim")
        self.telemetry_directory = get_data_directory("telemetry")
        self.settings = load_settings()
        
        # File processors for different data types
        self.file_processors = {
            ".jsonl": self._process_jsonl_file,
            ".json": self._process_json_file,
            ".csv": self._process_csv_file,
            ".npy": self._process_numpy_file,
            ".bag": self._process_rosbag_file,
            ".usd": self._process_usd_file,
            ".usda": self._process_usd_file,
            ".usdc": self._process_usd_file
        }
        
        # Data cache for real-time access
        self.data_cache = defaultdict(list)
        self.subscribers = defaultdict(list)
        
        # Statistics
        self.stats = {
            "files_processed": 0,
            "files_skipped": 0,
            "last_processed": None,
            "total_data_points": 0,
            "start_time": datetime.now()
        }
    
    async def initialize(self):
        """Initialize the data monitor service"""
        logger.info(f"Initializing Data Monitor Service...")
        logger.info(f"Monitoring directory: {self.data_directory}")
        logger.info(f"Telemetry directory: {self.telemetry_directory}")
        
        # Create directories if they don't exist
        self.data_directory.mkdir(parents=True, exist_ok=True)
        self.telemetry_directory.mkdir(parents=True, exist_ok=True)
        
        # Process existing files
        await self._process_existing_files()
        
        # Start file monitoring if enabled
        if self.settings.get("auto_monitor_data", True):
            await self.start_monitoring()
        
        logger.info("Data Monitor Service initialized")
    
    async def start_monitoring(self):
        """Start monitoring the data directory for new files"""
        if self.is_monitoring:
            logger.warning("Data monitoring is already running")
            return
        
        try:
            self.observer = Observer()
            event_handler = DataFileHandler(self._handle_file_event)
            self.observer.schedule(event_handler, str(self.data_directory), recursive=True)
            self.observer.start()
            self.is_monitoring = True
            logger.info("Started monitoring data directory")
        except Exception as e:
            logger.error(f"Failed to start data monitoring: {e}")
    
    async def stop_monitoring(self):
        """Stop monitoring the data directory"""
        if self.observer:
            self.observer.stop()
            self.observer.join()
            self.observer = None
            self.is_monitoring = False
            logger.info("Stopped monitoring data directory")
    
    def _handle_file_event(self, file_path: str, event_type: str):
        """Handle file system events"""
        try:
            asyncio.run(self._process_file(file_path, event_type))
        except Exception as e:
            logger.error(f"Error handling file event {file_path}: {e}")
    
    async def _process_existing_files(self):
        """Process existing files in the data directory"""
        logger.info("Processing existing files...")
        
        for file_path in self.data_directory.rglob("*"):
            if file_path.is_file():
                await self._process_file(str(file_path), "existing")
        
        logger.info(f"Processed {self.stats['files_processed']} existing files")
    
    async def _process_file(self, file_path: str, event_type: str):
        """Process a single file"""
        try:
            file_path_obj = Path(file_path)
            
            # Skip if file is too old (based on retention policy)
            if await self._should_skip_file(file_path_obj):
                self.stats["files_skipped"] += 1
                return
            
            # Determine file type and process accordingly
            file_extension = file_path_obj.suffix.lower()
            
            if file_extension in self.file_processors:
                await self.file_processors[file_extension](file_path_obj)
                self.stats["files_processed"] += 1
                self.stats["last_processed"] = datetime.now().isoformat()
                logger.info(f"Processed file: {file_path_obj.name}")
            else:
                logger.debug(f"Skipping file with unknown extension: {file_path_obj.name}")
                self.stats["files_skipped"] += 1
                
        except Exception as e:
            logger.error(f"Error processing file {file_path}: {e}")
    
    async def _should_skip_file(self, file_path: Path) -> bool:
        """Check if file should be skipped based on age"""
        retention_days = self.settings.get("data_retention_days", 30)
        cutoff_time = datetime.now() - timedelta(days=retention_days)
        
        try:
            file_time = datetime.fromtimestamp(file_path.stat().st_mtime)
            return file_time < cutoff_time
        except Exception:
            return False
    
    async def _process_jsonl_file(self, file_path: Path):
        """Process JSONL (JSON Lines) file"""
        try:
            async with aiofiles.open(file_path, 'r') as f:
                async for line in f:
                    try:
                        data = json.loads(line.strip())
                        await self._process_data_record(data, file_path.name)
                    except json.JSONDecodeError:
                        continue
        except Exception as e:
            logger.error(f"Error processing JSONL file {file_path}: {e}")
    
    async def _process_json_file(self, file_path: Path):
        """Process JSON file"""
        try:
            async with aiofiles.open(file_path, 'r') as f:
                content = await f.read()
                data = json.loads(content)
                await self._process_data_record(data, file_path.name)
        except Exception as e:
            logger.error(f"Error processing JSON file {file_path}: {e}")
    
    async def _process_csv_file(self, file_path: Path):
        """Process CSV file"""
        try:
            async with aiofiles.open(file_path, 'r') as f:
                # Read header
                header = (await f.readline()).strip().split(',')
                
                # Process each line
                async for line in f:
                    values = line.strip().split(',')
                    if len(values) == len(header):
                        data = dict(zip(header, values))
                        await self._process_data_record(data, file_path.name)
        except Exception as e:
            logger.error(f"Error processing CSV file {file_path}: {e}")
    
    async def _process_numpy_file(self, file_path: Path):
        """Process NumPy file"""
        try:
            # For now, just record metadata about the file
            data = {
                "file_type": "numpy",
                "file_name": file_path.name,
                "file_size": file_path.stat().st_size,
                "timestamp": datetime.now().isoformat()
            }
            await self._process_data_record(data, file_path.name)
        except Exception as e:
            logger.error(f"Error processing NumPy file {file_path}: {e}")
    
    async def _process_rosbag_file(self, file_path: Path):
        """Process ROS bag file"""
        try:
            # For now, just record metadata about the file
            data = {
                "file_type": "rosbag",
                "file_name": file_path.name,
                "file_size": file_path.stat().st_size,
                "timestamp": datetime.now().isoformat()
            }
            await self._process_data_record(data, file_path.name)
        except Exception as e:
            logger.error(f"Error processing ROS bag file {file_path}: {e}")
    
    async def _process_usd_file(self, file_path: Path):
        """Process USD file"""
        try:
            data = {
                "file_type": "usd",
                "file_name": file_path.name,
                "file_size": file_path.stat().st_size,
                "timestamp": datetime.now().isoformat()
            }
            await self._process_data_record(data, file_path.name)
        except Exception as e:
            logger.error(f"Error processing USD file {file_path}: {e}")
    
    async def _process_data_record(self, data: Dict[str, Any], source_file: str):
        """Process a single data record"""
        try:
            # Add metadata
            data["_source_file"] = source_file
            data["_processed_at"] = datetime.now().isoformat()
            
            # Determine data type and sensor ID
            sensor_id = data.get("sensor_id", "unknown")
            data_type = data.get("data_type", "unknown")
            
            # Store in cache
            cache_key = f"{sensor_id}_{data_type}"
            self.data_cache[cache_key].append(data)
            
            # Limit cache size
            if len(self.data_cache[cache_key]) > 1000:
                self.data_cache[cache_key] = self.data_cache[cache_key][-1000:]
            
            self.stats["total_data_points"] += 1
            
            # Notify subscribers
            await self._notify_subscribers(cache_key, data)
            
        except Exception as e:
            logger.error(f"Error processing data record: {e}")
    
    def subscribe_to_data(self, data_type: str, callback: Callable):
        """Subscribe to data updates"""
        self.subscribers[data_type].append(callback)
        logger.info(f"Added subscriber to data type: {data_type}")
    
    def unsubscribe_from_data(self, data_type: str, callback: Callable):
        """Unsubscribe from data updates"""
        if data_type in self.subscribers and callback in self.subscribers[data_type]:
            self.subscribers[data_type].remove(callback)
            logger.info(f"Removed subscriber from data type: {data_type}")
    
    async def _notify_subscribers(self, data_type: str, data: Dict[str, Any]):
        """Notify subscribers of new data"""
        if data_type in self.subscribers:
            for callback in self.subscribers[data_type]:
                try:
                    await callback(data)
                except Exception as e:
                    logger.error(f"Error in subscriber callback for {data_type}: {e}")
    
    def get_data_summary(self) -> Dict[str, Any]:
        """Get summary of monitored data"""
        return {
            "monitoring_active": self.is_monitoring,
            "data_directory": str(self.data_directory),
            "telemetry_directory": str(self.telemetry_directory),
            "stats": self.stats,
            "cache_keys": list(self.data_cache.keys()),
            "cache_sizes": {key: len(data) for key, data in self.data_cache.items()},
            "subscribers": {key: len(callbacks) for key, callbacks in self.subscribers.items()}
        }
    
    def get_cached_data(self, data_type: str, limit: int = 100) -> List[Dict[str, Any]]:
        """Get cached data for a specific type"""
        if data_type in self.data_cache:
            return self.data_cache[data_type][-limit:]
        return []
    
    def get_available_data_types(self) -> List[str]:
        """Get list of available data types"""
        return list(self.data_cache.keys())
    
    async def cleanup(self):
        """Cleanup the data monitor service"""
        logger.info("Cleaning up Data Monitor Service...")
        await self.stop_monitoring()
        logger.info("Data Monitor Service cleaned up") 