import asyncio
import json
import logging
import subprocess
import os
import platform
from typing import Dict, List, Optional, Any
from pathlib import Path
import websockets
import aiofiles
from datetime import datetime

logger = logging.getLogger(__name__)

class IsaacSimService:
    def __init__(self):
        self.isaac_sim_process: Optional[subprocess.Popen] = None
        self.websocket_connection: Optional[websockets.WebSocketServerProtocol] = None
        self.simulation_status = "stopped"
        self.current_usd_file: Optional[str] = None
        self.sensor_data_streams: Dict[str, Any] = {}
        self.extension_configs: Dict[str, Dict] = {}
        
        # Configuration - Will be updated from settings
        self.isaac_sim_path = os.getenv("ISAAC_SIM_PATH", r"C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat")
        self.workspace_path = os.getenv("ISAAC_SIM_WORKSPACE", "./isaacsim")
        self.usd_stages_path = os.getenv("USD_STAGES_PATH", "./content")
        
        # Platform-specific settings
        self.is_windows = platform.system() == "Windows"
        
    async def initialize(self):
        """Initialize Isaac Sim service"""
        logger.info("Initializing Isaac Sim service...")
        
        # Verify Isaac Sim path exists
        if not os.path.exists(self.isaac_sim_path):
            logger.warning(f"Isaac Sim path not found: {self.isaac_sim_path}")
            # Try alternative paths
            alternative_paths = [
                r"C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat",
                r"C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.exe",
                "isaac-sim",
                "isaac-sim.bat"
            ]
            
            for alt_path in alternative_paths:
                if os.path.exists(alt_path):
                    self.isaac_sim_path = alt_path
                    logger.info(f"Found Isaac Sim at: {self.isaac_sim_path}")
                    break
            else:
                logger.error("Isaac Sim executable not found in any expected location")
        
        # Load extension configurations
        await self.load_extension_configs()
        
        # Initialize sensor data streams
        self.sensor_data_streams = {
            "lidar": {"enabled": False, "data": []},
            "camera": {"enabled": False, "data": []},
            "radar": {"enabled": False, "data": []},
            "gps": {"enabled": False, "data": []},
            "imu": {"enabled": False, "data": []}
        }
        
        logger.info("Isaac Sim service initialized")
    
    def update_isaac_sim_path(self, installation_directory: str):
        """Update IsaacSim path from installation directory"""
        if installation_directory:
            # Construct the path to the IsaacSim executable
            if self.is_windows:
                # Windows: look for isaac-sim.bat or isaac-sim.exe
                possible_paths = [
                    os.path.join(installation_directory, "isaac-sim.bat"),
                    os.path.join(installation_directory, "isaac-sim.exe"),
                    os.path.join(installation_directory, "isaac-sim")
                ]
            else:
                # Unix-like: look for isaac-sim executable
                possible_paths = [
                    os.path.join(installation_directory, "isaac-sim"),
                    os.path.join(installation_directory, "isaac-sim.bat")
                ]
            
            # Find the first existing path
            for path in possible_paths:
                if os.path.exists(path):
                    self.isaac_sim_path = path
                    logger.info(f"Updated IsaacSim path to: {self.isaac_sim_path}")
                    return True
            
            logger.warning(f"No IsaacSim executable found in: {installation_directory}")
            return False
        return False
    
    async def load_extension_configs(self):
        """Load Isaac Sim extension configurations"""
        extension_config_path = Path(self.workspace_path) / "extensions.json"
        
        if extension_config_path.exists():
            async with aiofiles.open(extension_config_path, 'r') as f:
                content = await f.read()
                self.extension_configs = json.loads(content)
        else:
            # Default extension configurations
            self.extension_configs = {
                "omni.isaac.sim": {
                    "enabled": True,
                    "config": {
                        "physics_dt": 1.0/60.0,
                        "rendering_dt": 1.0/60.0
                    }
                },
                "omni.isaac.sensor": {
                    "enabled": True,
                    "config": {
                        "sensor_types": ["lidar", "camera", "radar", "gps", "imu"]
                    }
                },
                "omni.isaac.core": {
                    "enabled": True,
                    "config": {}
                }
            }
    
    async def check_isaac_sim_running(self) -> bool:
        """Check if Isaac Sim is currently running"""
        try:
            if self.is_windows:
                # Check for Isaac Sim processes on Windows
                result = subprocess.run(
                    ["tasklist", "/FI", "IMAGENAME eq isaac-sim.exe", "/FO", "CSV"],
                    capture_output=True,
                    text=True,
                    shell=True
                )
                return "isaac-sim.exe" in result.stdout
            else:
                # Check for Isaac Sim processes on Unix-like systems
                result = subprocess.run(
                    ["pgrep", "-f", "isaac-sim"],
                    capture_output=True,
                    text=True
                )
                return result.returncode == 0
        except Exception as e:
            logger.error(f"Error checking Isaac Sim status: {e}")
            return False
    
    async def start_simulation(self, usd_file: Optional[str] = None, headless: bool = True):
        """Start Isaac Sim simulation"""
        try:
            if self.simulation_status == "running":
                logger.warning("Simulation already running")
                return {"status": "error", "message": "Simulation already running"}
            
            # Check if Isaac Sim is already running externally
            if await self.check_isaac_sim_running():
                logger.info("Isaac Sim is already running externally")
                self.simulation_status = "running"
                return {"status": "success", "message": "Isaac Sim is already running"}
            
            # Prepare command based on platform
            if self.is_windows:
                # Windows: Use cmd to execute batch file
                cmd = ["cmd", "/c", self.isaac_sim_path]
            else:
                # Unix-like: Execute directly
                cmd = [self.isaac_sim_path]
            
            # Add Isaac Sim arguments
            if headless:
                cmd.extend(["--headless"])
            
            if usd_file:
                usd_path = Path(self.usd_stages_path) / usd_file
                if usd_path.exists():
                    cmd.extend(["--stage", str(usd_path)])
                    self.current_usd_file = usd_file
                else:
                    return {"status": "error", "message": f"USD file not found: {usd_file}"}
            
            # Add extension configurations
            for ext_name, ext_config in self.extension_configs.items():
                if ext_config.get("enabled", False):
                    cmd.extend(["--ext-folder", ext_name])
            
            logger.info(f"Starting Isaac Sim with command: {' '.join(cmd)}")
            
            # Start Isaac Sim process
            if self.is_windows:
                # Windows: Use shell=True for batch file execution
                self.isaac_sim_process = subprocess.Popen(
                    cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    shell=True,
                    cwd=self.workspace_path
                )
            else:
                # Unix-like: Direct execution
                self.isaac_sim_process = subprocess.Popen(
                    cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    cwd=self.workspace_path
                )
            
            self.simulation_status = "starting"
            
            # Wait for startup and check status
            for i in range(10):  # Wait up to 10 seconds
                await asyncio.sleep(1)
                
                # Check if process is still running
                if self.isaac_sim_process and self.isaac_sim_process.poll() is not None:
                    # Process exited
                    error_output = self.isaac_sim_process.stderr.read().decode() if self.isaac_sim_process.stderr else "Unknown error"
                    logger.error(f"Isaac Sim process exited: {error_output}")
                    self.simulation_status = "error"
                    return {"status": "error", "message": f"Isaac Sim failed to start: {error_output}"}
                
                # Check if Isaac Sim is now running
                if await self.check_isaac_sim_running():
                    self.simulation_status = "running"
                    logger.info(f"Isaac Sim simulation started successfully with USD: {usd_file}")
                    return {"status": "success", "message": "Isaac Sim started successfully"}
            
            # If we get here, Isaac Sim didn't start within the timeout
            self.simulation_status = "error"
            return {"status": "error", "message": "Isaac Sim failed to start within timeout period"}
                
        except Exception as e:
            logger.error(f"Error starting simulation: {e}")
            self.simulation_status = "error"
            return {"status": "error", "message": str(e)}
    
    async def stop_simulation(self):
        """Stop Isaac Sim simulation"""
        try:
            if self.simulation_status == "stopped":
                return {"status": "success", "message": "Simulation already stopped"}
            
            # Stop our managed process if it exists
            if self.isaac_sim_process:
                self.isaac_sim_process.terminate()
                await asyncio.sleep(2)
                
                if self.isaac_sim_process.poll() is None:
                    self.isaac_sim_process.kill()
                
                self.isaac_sim_process = None
            
            # Also try to stop any external Isaac Sim processes
            if self.is_windows:
                try:
                    subprocess.run(
                        ["taskkill", "/F", "/IM", "isaac-sim.exe"],
                        capture_output=True,
                        shell=True
                    )
                except Exception as e:
                    logger.warning(f"Could not kill external Isaac Sim process: {e}")
            else:
                try:
                    subprocess.run(["pkill", "-f", "isaac-sim"], capture_output=True)
                except Exception as e:
                    logger.warning(f"Could not kill external Isaac Sim process: {e}")
            
            self.simulation_status = "stopped"
            self.current_usd_file = None
            
            logger.info("Isaac Sim simulation stopped")
            return {"status": "success", "message": "Simulation stopped successfully"}
            
        except Exception as e:
            logger.error(f"Error stopping simulation: {e}")
            return {"status": "error", "message": str(e)}
    
    async def pause_simulation(self):
        """Pause Isaac Sim simulation"""
        if self.simulation_status == "running":
            self.simulation_status = "paused"
            logger.info("Simulation paused")
            return {"status": "success", "message": "Simulation paused"}
        else:
            return {"status": "error", "message": "Simulation not running"}
    
    async def resume_simulation(self):
        """Resume Isaac Sim simulation"""
        if self.simulation_status == "paused":
            self.simulation_status = "running"
            logger.info("Simulation resumed")
            return {"status": "success", "message": "Simulation resumed"}
        else:
            return {"status": "error", "message": "Simulation not paused"}
    
    async def load_usd_stage(self, usd_file: str):
        """Load a USD stage file"""
        try:
            usd_path = Path(self.usd_stages_path) / usd_file
            
            if not usd_path.exists():
                return {"status": "error", "message": f"USD file not found: {usd_file}"}
            
            # If simulation is running, restart with new USD
            if self.simulation_status == "running":
                await self.stop_simulation()
                await asyncio.sleep(1)
            
            result = await self.start_simulation(usd_file)
            if result["status"] == "success":
                self.current_usd_file = usd_file
            
            return result
            
        except Exception as e:
            logger.error(f"Error loading USD stage: {e}")
            return {"status": "error", "message": str(e)}
    
    async def get_available_usd_files(self) -> List[Dict[str, str]]:
        """Get list of available USD files"""
        try:
            usd_path = Path(self.usd_stages_path)
            usd_files = []
            
            if usd_path.exists():
                for file_path in usd_path.glob("*.usd*"):
                    usd_files.append({
                        "name": file_path.name,
                        "path": str(file_path),
                        "size": file_path.stat().st_size,
                        "modified": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
                    })
            
            return usd_files
            
        except Exception as e:
            logger.error(f"Error getting USD files: {e}")
            return []
    
    async def configure_sensor(self, sensor_id: str, sensor_config: Dict[str, Any]):
        """Configure a sensor in the simulation"""
        try:
            if sensor_id in self.sensor_data_streams:
                self.sensor_data_streams[sensor_id].update(sensor_config)
                self.sensor_data_streams[sensor_id]["enabled"] = True
                
                logger.info(f"Configured sensor {sensor_id}: {sensor_config}")
                return {"status": "success", "message": f"Sensor {sensor_id} configured"}
            else:
                return {"status": "error", "message": f"Unknown sensor type: {sensor_id}"}
                
        except Exception as e:
            logger.error(f"Error configuring sensor: {e}")
            return {"status": "error", "message": str(e)}
    
    async def get_sensor_data(self, sensor_id: str) -> Dict[str, Any]:
        """Get current sensor data"""
        if sensor_id in self.sensor_data_streams:
            return self.sensor_data_streams[sensor_id]
        else:
            return {"enabled": False, "data": []}
    
    async def get_simulation_status(self) -> Dict[str, Any]:
        """Get current simulation status"""
        # Check if Isaac Sim is actually running
        is_running = await self.check_isaac_sim_running()
        
        # Update status if Isaac Sim is running but our status says otherwise
        if is_running and self.simulation_status not in ["running", "starting"]:
            self.simulation_status = "running"
        elif not is_running and self.simulation_status == "running":
            self.simulation_status = "stopped"
        
        return {
            "status": self.simulation_status,
            "current_usd_file": self.current_usd_file,
            "process_running": self.isaac_sim_process is not None and self.isaac_sim_process.poll() is None,
            "isaac_sim_running": is_running,
            "isaac_sim_path": self.isaac_sim_path,
            "sensors": {sensor_id: config["enabled"] for sensor_id, config in self.sensor_data_streams.items()},
            "timestamp": datetime.now().isoformat()
        }
    
    async def get_simulation_logs(self, lines: int = 100) -> List[str]:
        """Get recent simulation logs"""
        try:
            if self.isaac_sim_process and self.isaac_sim_process.stdout:
                # This is a simplified version - in practice, you'd want to capture logs in real-time
                return [f"Simulation {self.simulation_status} - {datetime.now().isoformat()}"]
            else:
                return ["No simulation logs available"]
        except Exception as e:
            logger.error(f"Error getting simulation logs: {e}")
            return [f"Error retrieving logs: {e}"]
    
    async def cleanup(self):
        """Cleanup Isaac Sim service"""
        logger.info("Cleaning up Isaac Sim service...")
        await self.stop_simulation()
        logger.info("Isaac Sim service cleaned up") 