from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import json
import asyncio
from typing import List, Dict, Any, Optional
import logging
import uuid
from datetime import datetime
import os
from pathlib import Path
from fastapi import UploadFile, File, Body
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
import numpy as np
import numpy.ma as ma
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import io
import base64
try:
    from pxr import Usd, Sdf
    USD_AVAILABLE = True
except ImportError:
    USD_AVAILABLE = False
    print("USD library (pxr) not available. USD file operations will be disabled.")

from backend.models.mbse import (
    Project, VModelStage, Requirement, Component, TestCase, 
    Artifact, TestResult, TraceabilityMatrix, TestCaseResult
)
from backend.models.database import get_db, create_tables, TestCaseDB, TestResultDB, KanbanTaskDB, SysMLDocumentDB, MBSEToolDB, MBSEToolFlowDB, TemplateDB, WorkflowProgressDB, SimulationConfigDB
from pydantic import BaseModel
from fastapi import Path as FastAPIPath, Body
from backend.services.mbse_service import DigitalTestbedService
from backend.services.cameo_service import CameoService
from backend.services.doors_service import DOORSService
from backend.services.isaac_sim_service import IsaacSimService
from backend.services.telemetry_service import TelemetryService
from backend.services.data_monitor_service import DataMonitorService
from backend.services.telemetry_file_watcher import TelemetryFileWatcher
from backend.websocket_manager import WebSocketManager
from backend.config import load_settings, save_settings, get_data_directory
import subprocess

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global services
digital_testbed_service = DigitalTestbedService()
cameo_service = CameoService()
doors_service = DOORSService()
isaac_sim_service = IsaacSimService()
telemetry_service = TelemetryService()
data_monitor_service = DataMonitorService()
telemetry_file_watcher = TelemetryFileWatcher()
websocket_manager = WebSocketManager()

app_settings = load_settings()

USD_DIR = Path("backend/static/usd")
USD_DIR.mkdir(parents=True, exist_ok=True)

sim_jobs = {}
import uuid
import threading
import time

import json

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Digital Testbed API...")
    
    # Initialize database tables
    create_tables()
    logger.info("Database tables initialized")
    
    # Populate with mock test cases if database is empty
    await populate_mock_data()
    
    await digital_testbed_service.initialize()
    await cameo_service.initialize()
    await doors_service.initialize()
    await isaac_sim_service.initialize()
    await data_monitor_service.initialize()
    
    # Update IsaacSim path from saved installation directory
    saved_installation_dir = app_settings.get("isaac_sim_installation_directory")
    if saved_installation_dir:
        isaac_sim_service.update_isaac_sim_path(saved_installation_dir)
    
    # Start telemetry file watcher
    await telemetry_file_watcher.start()
    
    # Subscribe telemetry file watcher to websocket manager
    telemetry_file_watcher.subscribe("all", lambda data: asyncio.create_task(
        websocket_manager.broadcast_telemetry_data(data["sensor_id"], data)
    ))
    
    # Start telemetry service
    for sensor_id in telemetry_service.sensors:
        await telemetry_service.start_sensor_stream(sensor_id)
    
    yield
    
    # Shutdown
    logger.info("Shutting down Digital Testbed API...")
    await digital_testbed_service.cleanup()
    await cameo_service.cleanup()
    await doors_service.cleanup()
    await isaac_sim_service.cleanup()
    await data_monitor_service.cleanup()
    await telemetry_service.cleanup()
    await telemetry_file_watcher.stop()

async def populate_mock_data():
    """Populate database with mock test cases if empty"""
    try:
        from backend.models.database import get_db
        db = next(get_db())
        
        # Check if test cases exist
        existing_test_cases = db.query(TestCaseDB).count()
        if existing_test_cases == 0:
            logger.info("Populating database with mock test cases...")
            
            # Create mock test cases
            mock_test_cases = [
                TestCaseDB(
                    id="TEST-001",
                    project_id="xm30-project",
                    name="Real-time Data Processing Test",
                    description="Verify system processes data within 100ms latency requirement",
                    type="system",
                    status="ready",
                    requirements=json.dumps(["REQ-001"]),
                    components=json.dumps(["COMP-001", "COMP-002"]),
                    artifacts=json.dumps(["art-005"])
                ),
                TestCaseDB(
                    id="TEST-002",
                    project_id="xm30-project",
                    name="Concurrent User Load Test",
                    description="Test system performance with 1000 concurrent users",
                    type="system",
                    status="ready",
                    requirements=json.dumps(["REQ-002"]),
                    components=json.dumps(["COMP-001", "COMP-003"]),
                    artifacts=json.dumps([])
                ),
                TestCaseDB(
                    id="TEST-003",
                    project_id="xm30-project",
                    name="Authentication Security Test",
                    description="Verify secure data access and authentication",
                    type="system",
                    status="ready",
                    requirements=json.dumps(["REQ-003"]),
                    components=json.dumps(["COMP-004"]),
                    artifacts=json.dumps([])
                ),
                TestCaseDB(
                    id="TEST-004",
                    project_id="xm30-project",
                    name="XM30 360° EO/IR Camera Suite Test",
                    description="Test distributed aperture system for 360° situational awareness",
                    type="system",
                    status="ready",
                    requirements=json.dumps(["REQ-XM30-EOIR-001"]),
                    components=json.dumps(["xm30-eo-ir-suite"]),
                    artifacts=json.dumps(["eo-ir-test-report.pdf"])
                ),
                TestCaseDB(
                    id="TEST-005",
                    project_id="xm30-project",
                    name="Bradley Sensor Integration Test",
                    description="Test integration between Bradley sensors and control systems",
                    type="integration",
                    status="ready",
                    requirements=json.dumps(["REQ-BRADLEY-001"]),
                    components=json.dumps(["bradley-sensors", "control-system"]),
                    artifacts=json.dumps(["sensor-integration-report.pdf"])
                )
            ]
            
            for test_case in mock_test_cases:
                db.add(test_case)
            
            db.commit()
            logger.info(f"Created {len(mock_test_cases)} mock test cases")
        else:
            logger.info(f"Database already contains {existing_test_cases} test cases")
            
    except Exception as e:
        logger.error(f"Error populating mock data: {e}")
        if 'db' in locals():
            db.rollback()

app = FastAPI(
    title="Digital Testbed API",
    description="Digital Testbed API with V-Model support",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/static", StaticFiles(directory="backend/static"), name="static")

# Mount scenario data for static serving
app.mount("/static/scenario", StaticFiles(directory=app_settings["scenario_data_dir"]), name="scenario")

# Location metadata management
LOCATION_METADATA_PATH = Path("backend/location_metadata.json")
location_metadata = {}

def load_location_metadata():
    global location_metadata
    if LOCATION_METADATA_PATH.exists():
        with open(LOCATION_METADATA_PATH, "r") as f:
            location_metadata = json.load(f)
    else:
        location_metadata = {}

def save_location_metadata():
    with open(LOCATION_METADATA_PATH, "w") as f:
        json.dump(location_metadata, f, indent=2)

load_location_metadata()

@app.get("/api/locations/metadata")
def get_location_metadata():
    return location_metadata

@app.post("/api/locations/metadata")
def update_location_metadata(payload: dict):
    # payload: {id, usdFile}
    loc_id = payload.get("id")
    if not loc_id:
        return {"error": "Missing id"}
    if loc_id not in location_metadata:
        location_metadata[loc_id] = {}
    if "usdFile" in payload:
        location_metadata[loc_id]["usdFile"] = payload["usdFile"]
    save_location_metadata()
    return {"status": "ok", "metadata": location_metadata[loc_id]}

@app.post("/api/sim/run")
def run_simulation(payload: dict):
    # Accepts {location_id, usd_file, params...}
    job_id = str(uuid.uuid4())
    sim_jobs[job_id] = {"status": "running", "start": time.time()}
    # Simulate a background job
    def simulate():
        time.sleep(5)  # Simulate work
        sim_jobs[job_id]["status"] = "completed"
    threading.Thread(target=simulate, daemon=True).start()
    return {"job_id": job_id, "status": "running"}

@app.get("/api/sim/status/{job_id}")
def get_sim_status(job_id: str):
    job = sim_jobs.get(job_id)
    if not job:
        return {"status": "not_found"}
    return {"status": job["status"]}

# WebSocket endpoint for real-time updates
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket_manager.connect(websocket)
    try:
        while True:
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=5)
                print(f"WebSocket received: {repr(data)}")  # DEBUG
                
                if not data.strip():
                    continue
                
                # Try to parse as JSON for structured messages
                try:
                    message = json.loads(data)
                    
                    # Handle different message types
                    if message["type"] == "subscribe_project":
                        await websocket_manager.subscribe_to_project(websocket, message["project_id"])
                    elif message["type"] == "subscribe_telemetry":
                        await websocket_manager.subscribe_to_telemetry(websocket, message["sensor_id"])
                    elif message["type"] == "unsubscribe_telemetry":
                        await websocket_manager.unsubscribe_from_telemetry(websocket, message["sensor_id"])
                    elif message["type"] == "subscribe_data_monitor":
                        await websocket_manager.subscribe_to_data_monitor(websocket)
                    elif message["type"] == "unsubscribe_data_monitor":
                        await websocket_manager.unsubscribe_from_data_monitor(websocket)
                    elif message["type"] == "stage_update":
                        await handle_stage_update(message)
                    elif message["type"] == "requirement_update":
                        await handle_requirement_update(message)
                    else:
                        # Unknown message type, echo it back (firewall test compatibility)
                        await websocket.send_text(f"Echo: {data}")
                        logging.info(f"Received and echoed: {data}")
                        
                except json.JSONDecodeError:
                    # Not JSON, treat as plain text and echo back (firewall test compatibility)
                    await websocket.send_text(f"Echo: {data}")
                    logging.info(f"Received and echoed: {data}")
                    
            except asyncio.TimeoutError:
                # Send heartbeat to keep connection alive
                await websocket.send_text("heartbeat")
                
    except WebSocketDisconnect:
        await websocket_manager.disconnect(websocket)

async def handle_stage_update(message: Dict[str, Any]):
    """Handle stage status updates and broadcast to subscribers"""
    try:
        stage_id = message["stage_id"]
        status = message["status"]
        progress = message.get("progress", 0)
        
        # Update in service
        await digital_testbed_service.update_stage_status(stage_id, status, progress)
        
        # Broadcast to subscribers
        await websocket_manager.broadcast_stage_update(stage_id, status, progress)
        
    except Exception as e:
        logger.error(f"Error handling stage update: {e}")

async def handle_requirement_update(message: Dict[str, Any]):
    """Handle requirement status updates and broadcast to subscribers"""
    try:
        requirement_id = message["requirement_id"]
        status = message["status"]
        
        # Update in service
        await digital_testbed_service.update_requirement_status(requirement_id, status)
        
        # Broadcast to subscribers
        await websocket_manager.broadcast_requirement_update(requirement_id, status)
        
    except Exception as e:
        logger.error(f"Error handling requirement update: {e}")

# Project endpoints
@app.get("/api/projects", response_model=List[Project])
async def get_projects():
    """Get all projects"""
    return await digital_testbed_service.get_projects()

@app.get("/api/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    """Get a specific project by ID"""
    project = await digital_testbed_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@app.post("/api/projects", response_model=Project)
async def create_project(project: Project):
    """Create a new project"""
    return await digital_testbed_service.create_project(project)

# V-Model endpoints
@app.get("/api/projects/{project_id}/v-model", response_model=List[VModelStage])
async def get_v_model_stages(project_id: str):
    """Get V-Model stages for a project"""
    return await digital_testbed_service.get_v_model_stages(project_id)

@app.put("/api/projects/{project_id}/v-model/{stage_id}")
async def update_v_model_stage(project_id: str, stage_id: str, stage: VModelStage):
    """Update a V-Model stage"""
    updated_stage = await digital_testbed_service.update_v_model_stage(project_id, stage_id, stage)
    if not updated_stage:
        raise HTTPException(status_code=404, detail="Stage not found")
    return updated_stage

# Requirements endpoints
@app.get("/api/projects/{project_id}/requirements", response_model=List[Requirement])
async def get_requirements(project_id: str):
    """Get requirements for a project"""
    return await digital_testbed_service.get_requirements(project_id)

@app.get("/api/projects/{project_id}/requirements/{requirement_id}", response_model=Requirement)
async def get_requirement(project_id: str, requirement_id: str):
    """Get a specific requirement"""
    requirement = await digital_testbed_service.get_requirement(project_id, requirement_id)
    if not requirement:
        raise HTTPException(status_code=404, detail="Requirement not found")
    return requirement

@app.post("/api/projects/{project_id}/requirements", response_model=Requirement)
async def create_requirement(project_id: str, requirement: Requirement):
    """Create a new requirement"""
    return await digital_testbed_service.create_requirement(project_id, requirement)

# Components endpoints
@app.get("/api/projects/{project_id}/components", response_model=List[Component])
async def get_components(project_id: str):
    """Get components for a project"""
    return await digital_testbed_service.get_components(project_id)

@app.get("/api/projects/{project_id}/components/{component_id}", response_model=Component)
async def get_component(project_id: str, component_id: str):
    """Get a specific component"""
    component = await digital_testbed_service.get_component(project_id, component_id)
    if not component:
        raise HTTPException(status_code=404, detail="Component not found")
    return component

# Test cases endpoints
@app.get("/api/projects/{project_id}/test-cases", response_model=List[TestCase])
async def get_test_cases(project_id: str):
    """Get test cases for a project"""
    return await digital_testbed_service.get_test_cases(project_id)

@app.post("/api/projects/{project_id}/test-cases/{test_id}/run")
async def run_test_case(project_id: str, test_id: str):
    """Run a test case"""
    result = await digital_testbed_service.run_test_case(project_id, test_id)
    if not result:
        raise HTTPException(status_code=404, detail="Test case not found")
    return result

# Traceability endpoints
@app.get("/api/projects/{project_id}/traceability", response_model=List[TraceabilityMatrix])
async def get_traceability_matrix(project_id: str):
    """Get traceability matrix for a project"""
    return await digital_testbed_service.get_traceability_matrix(project_id)

# Cameo integration endpoints
@app.get("/api/cameo/models")
async def get_cameo_models():
    """Get SysML models from Cameo"""
    try:
        models = await cameo_service.get_models()
        return models
    except Exception as e:
        logger.error(f"Error fetching Cameo models: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch Cameo models")

@app.get("/api/cameo/models/{model_id}/diagrams")
async def get_cameo_diagrams(model_id: str):
    """Get diagrams from a specific Cameo model"""
    try:
        diagrams = await cameo_service.get_diagrams(model_id)
        return diagrams
    except Exception as e:
        logger.error(f"Error fetching Cameo diagrams: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch Cameo diagrams")

@app.get("/api/cameo/diagrams/{diagram_id}/export")
async def export_cameo_diagram(diagram_id: str, format: str = "png"):
    """Export a Cameo diagram"""
    try:
        export_data = await cameo_service.export_diagram(diagram_id, format)
        return export_data
    except Exception as e:
        logger.error(f"Error exporting Cameo diagram: {e}")
        raise HTTPException(status_code=500, detail="Failed to export diagram")

# DOORS integration endpoints
@app.get("/api/doors/requirements")
async def get_doors_requirements(project_id: str = Query(..., description="Project ID to get requirements for")):
    """Get requirements from DOORS"""
    try:
        requirements = await doors_service.get_requirements(project_id)
        return requirements
    except Exception as e:
        logger.error(f"Error fetching DOORS requirements: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch DOORS requirements")

# @app.post("/api/doors/requirements/sync")
# async def sync_doors_requirements(project_id: str):
#     """Sync requirements from DOORS to MBSE project"""
#     try:
#         synced_count = await doors_service.sync_requirements(project_id)
#         return {"message": f"Synced {synced_count} requirements from DOORS"}
#     except Exception as e:
#         logger.error(f"Error syncing DOORS requirements: {e}")
#         raise HTTPException(status_code=500, detail="Failed to sync DOORS requirements")

# Isaac Sim integration endpoints
@app.post("/api/isaac-sim/start")
async def start_isaac_sim_simulation(usd_file: Optional[str] = None, headless: bool = True):
    """Start Isaac Sim simulation"""
    try:
        result = await isaac_sim_service.start_simulation(usd_file, headless)
        return result
    except Exception as e:
        logger.error(f"Error starting Isaac Sim simulation: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to start Isaac Sim simulation: {str(e)}")

@app.post("/api/isaac-sim/stop")
async def stop_isaac_sim_simulation():
    """Stop Isaac Sim simulation"""
    try:
        result = await isaac_sim_service.stop_simulation()
        return result
    except Exception as e:
        logger.error(f"Error stopping Isaac Sim simulation: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to stop Isaac Sim simulation: {str(e)}")

@app.post("/api/isaac-sim/pause")
async def pause_isaac_sim_simulation():
    """Pause Isaac Sim simulation"""
    try:
        result = await isaac_sim_service.pause_simulation()
        return result
    except Exception as e:
        logger.error(f"Error pausing Isaac Sim simulation: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to pause Isaac Sim simulation: {str(e)}")

@app.post("/api/isaac-sim/resume")
async def resume_isaac_sim_simulation():
    """Resume Isaac Sim simulation"""
    try:
        result = await isaac_sim_service.resume_simulation()
        return result
    except Exception as e:
        logger.error(f"Error resuming Isaac Sim simulation: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to resume Isaac Sim simulation: {str(e)}")

@app.get("/api/isaac-sim/status")
async def get_isaac_sim_status():
    """Get Isaac Sim simulation status"""
    try:
        status = await isaac_sim_service.get_simulation_status()
        return status
    except Exception as e:
        logger.error(f"Error getting Isaac Sim status: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get Isaac Sim status: {str(e)}")

@app.get("/api/isaac-sim/check-running")
async def check_isaac_sim_running():
    """Check if Isaac Sim is currently running"""
    try:
        is_running = await isaac_sim_service.check_isaac_sim_running()
        return {"running": is_running, "timestamp": datetime.now().isoformat()}
    except Exception as e:
        logger.error(f"Error checking Isaac Sim running status: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to check Isaac Sim running status: {str(e)}")

@app.post("/api/isaac-sim/launch")
async def launch_isaac_sim(usd_file: Optional[str] = None, headless: bool = True):
    """Launch Isaac Sim (alias for start)"""
    try:
        result = await isaac_sim_service.start_simulation(usd_file, headless)
        return result
    except Exception as e:
        logger.error(f"Error launching Isaac Sim: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to launch Isaac Sim: {str(e)}")

@app.get("/api/isaac-sim/usd-files")
async def get_available_usd_files():
    """Get list of available USD files"""
    try:
        usd_files = await isaac_sim_service.get_available_usd_files()
        return {"usd_files": usd_files}
    except Exception as e:
        logger.error(f"Error getting USD files: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get USD files: {str(e)}")

@app.post("/api/isaac-sim/load-usd")
async def load_usd_stage(usd_file: str):
    """Load a USD stage file"""
    try:
        result = await isaac_sim_service.load_usd_stage(usd_file)
        return result
    except Exception as e:
        logger.error(f"Error loading USD stage: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to load USD stage: {str(e)}")

@app.post("/api/isaac-sim/configure-sensor")
async def configure_sensor(sensor_id: str, sensor_config: Dict[str, Any]):
    """Configure a sensor in the simulation"""
    try:
        result = await isaac_sim_service.configure_sensor(sensor_id, sensor_config)
        return result
    except Exception as e:
        logger.error(f"Error configuring sensor: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to configure sensor: {str(e)}")

@app.get("/api/isaac-sim/sensor-data/{sensor_id}")
async def get_sensor_data(sensor_id: str):
    """Get sensor data"""
    try:
        data = await isaac_sim_service.get_sensor_data(sensor_id)
        return data
    except Exception as e:
        logger.error(f"Error getting sensor data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get sensor data: {str(e)}")

@app.get("/api/isaac-sim/logs")
async def get_simulation_logs(lines: int = 100):
    """Get simulation logs"""
    try:
        logs = await isaac_sim_service.get_simulation_logs(lines)
        return {"logs": logs}
    except Exception as e:
        logger.error(f"Error getting simulation logs: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get simulation logs: {str(e)}")

@app.post("/api/isaac-sim/set-directory")
async def set_isaac_sim_directory(payload: dict):
    """Set IsaacSim data directory"""
    try:
        directory = payload.get("directory")
        if not directory:
            raise HTTPException(status_code=400, detail="Directory is required")
        
        # Save to settings
        app_settings["isaac_sim_data_directory"] = directory
        save_settings(app_settings)
        
        return {"message": "Directory set successfully", "directory": directory}
    except Exception as e:
        logger.error(f"Error setting IsaacSim directory: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/isaac-sim/get-directory")
async def get_isaac_sim_directory():
    """Get IsaacSim data directory"""
    try:
        directory = app_settings.get("isaac_sim_data_directory", "")
        return {"directory": directory}
    except Exception as e:
        logger.error(f"Error getting IsaacSim directory: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/isaac-sim/set-installation-directory")
async def set_isaac_sim_installation_directory(payload: dict):
    """Set IsaacSim installation directory"""
    try:
        directory = payload.get("directory")
        if not directory:
            raise HTTPException(status_code=400, detail="Directory is required")
        
        # Save to settings
        app_settings["isaac_sim_installation_directory"] = directory
        save_settings(app_settings)
        
        # Update IsaacSim service with new path
        isaac_sim_service.update_isaac_sim_path(directory)
        
        return {"message": "IsaacSim installation directory set successfully", "directory": directory}
    except Exception as e:
        logger.error(f"Error setting IsaacSim installation directory: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/isaac-sim/get-installation-directory")
async def get_isaac_sim_installation_directory():
    """Get IsaacSim installation directory"""
    try:
        directory = app_settings.get("isaac_sim_installation_directory", "")
        return {"directory": directory}
    except Exception as e:
        logger.error(f"Error getting IsaacSim installation directory: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Telemetry endpoints
@app.get("/api/telemetry/sensors")
async def get_all_sensors():
    """Get all sensor configurations and status"""
    try:
        status = telemetry_service.get_all_sensor_status()
        return {"sensors": status}
    except Exception as e:
        logger.error(f"Error getting sensor status: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get sensor status: {str(e)}")

@app.get("/api/telemetry/sensors/{sensor_id}")
async def get_sensor_status(sensor_id: str):
    """Get specific sensor status"""
    try:
        status = telemetry_service.get_sensor_status(sensor_id)
        return status
    except Exception as e:
        logger.error(f"Error getting sensor status: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get sensor status: {str(e)}")

@app.get("/api/telemetry/sensors/{sensor_id}/data")
async def get_sensor_data_api(sensor_id: str, limit: int = 100):
    """Get recent sensor data"""
    try:
        data = telemetry_service.get_sensor_data(sensor_id, limit)
        return {"sensor_id": sensor_id, "data": data}
    except Exception as e:
        logger.error(f"Error getting sensor data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get sensor data: {str(e)}")

@app.post("/api/telemetry/sensors/{sensor_id}/configure")
async def configure_sensor_api(sensor_id: str, config: Dict[str, Any]):
    """Configure a sensor"""
    try:
        telemetry_service.configure_sensor(sensor_id, **config)
        return {"status": "success", "message": f"Sensor {sensor_id} configured"}
    except Exception as e:
        logger.error(f"Error configuring sensor: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to configure sensor: {str(e)}")

@app.post("/api/telemetry/sensors/{sensor_id}/start")
async def start_sensor_stream(sensor_id: str):
    """Start sensor data stream"""
    try:
        await telemetry_service.start_sensor_stream(sensor_id)
        return {"status": "success", "message": f"Sensor {sensor_id} stream started"}
    except Exception as e:
        logger.error(f"Error starting sensor stream: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to start sensor stream: {str(e)}")

@app.post("/api/telemetry/sensors/{sensor_id}/stop")
async def stop_sensor_stream(sensor_id: str):
    """Stop sensor data stream"""
    try:
        await telemetry_service.stop_sensor_stream(sensor_id)
        return {"status": "success", "message": f"Sensor {sensor_id} stream stopped"}
    except Exception as e:
        logger.error(f"Error stopping sensor stream: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to stop sensor stream: {str(e)}")

@app.get("/api/telemetry/summary")
async def get_telemetry_summary():
    """Get telemetry system summary"""
    try:
        summary = await telemetry_service.get_telemetry_summary()
        return summary
    except Exception as e:
        logger.error(f"Error getting telemetry summary: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get telemetry summary: {str(e)}")

# Telemetry file watcher endpoints
@app.get("/api/telemetry/files/available-sensors")
async def get_available_telemetry_sensors():
    """Get list of available sensor types from telemetry files"""
    try:
        sensors = telemetry_file_watcher.get_available_sensors()
        return {"sensors": sensors}
    except Exception as e:
        logger.error(f"Error getting available sensors: {e}")
        raise HTTPException(status_code=500, detail="Failed to get available sensors")

@app.get("/api/telemetry/files/stats")
async def get_telemetry_file_stats():
    """Get statistics about telemetry files"""
    try:
        stats = telemetry_file_watcher.get_file_stats()
        return stats
    except Exception as e:
        logger.error(f"Error getting telemetry file stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to get telemetry file stats")

@app.post("/api/telemetry/files/start-watching")
async def start_telemetry_file_watching():
    """Start watching telemetry files for new data"""
    try:
        await telemetry_file_watcher.start()
        return {"message": "Telemetry file watching started"}
    except Exception as e:
        logger.error(f"Error starting telemetry file watching: {e}")
        raise HTTPException(status_code=500, detail="Failed to start telemetry file watching")

@app.post("/api/telemetry/files/stop-watching")
async def stop_telemetry_file_watching():
    """Stop watching telemetry files"""
    try:
        await telemetry_file_watcher.stop()
        return {"message": "Telemetry file watching stopped"}
    except Exception as e:
        logger.error(f"Error stopping telemetry file watching: {e}")
        raise HTTPException(status_code=500, detail="Failed to stop telemetry file watching")

@app.get("/api/telemetry/stream")
async def get_telemetry_stream(sensor_id: Optional[str] = None, limit: int = 100):
    """Get telemetry data from public/telemetry directory"""
    try:
        from pathlib import Path
        import json
        import time
        
        telemetry_dir = Path("public/telemetry")
        if not telemetry_dir.exists():
            return {"data": [], "count": 0, "message": "No telemetry directory found"}
        
        all_data = []
        
        # Get all telemetry files
        files = list(telemetry_dir.glob("telemetry_data_*.jsonl"))
        
        for file_path in files:
            # Extract sensor type from filename
            filename = file_path.name
            file_sensor_type = filename.replace('telemetry_data_', '').replace('.jsonl', '')
            if '_' in file_sensor_type:
                file_sensor_type = file_sensor_type.rsplit('_', 1)[0]
            
            # Filter by sensor_id if specified
            if sensor_id and file_sensor_type != sensor_id:
                continue
            
            try:
                # Only process .jsonl files
                if not file_path.name.endswith('.jsonl'):
                    continue
                # Read the last N lines from the file
                with open(file_path, 'r') as f:
                    lines = f.readlines()
                    # Get the last 'limit' lines
                    recent_lines = lines[-limit:] if len(lines) > limit else lines
                    
                    for line in recent_lines:
                        try:
                            data = json.loads(line.strip())
                            # Add metadata
                            telemetry_data = {
                                "sensor_id": file_sensor_type,
                                "sensor_name": telemetry_file_watcher.sensor_mapping.get(file_sensor_type, file_sensor_type),
                                "timestamp": data.get('timestamp', time.time()),
                                "data": data,
                                "data_type": telemetry_file_watcher.get_data_type(file_sensor_type),
                                "quality_score": 0.95,
                                "metadata": {
                                    "source": "public/telemetry",
                                    "file": filename,
                                    "file_timestamp": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
                                }
                            }
                            all_data.append(telemetry_data)
                        except json.JSONDecodeError:
                            continue
                            
            except Exception as e:
                logger.error(f"Error reading telemetry file {file_path}: {e}")
                continue
        
        # Sort by timestamp and limit results
        all_data.sort(key=lambda x: x['timestamp'], reverse=True)
        all_data = all_data[:limit]
        
        return {
            "data": all_data,
            "count": len(all_data),
            "sensor_id": sensor_id,
            "source": "public/telemetry"
        }
        
    except Exception as e:
        logger.error(f"Error getting telemetry stream: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get telemetry stream: {str(e)}")

# JSONL chunking endpoints (from firewall test)
@app.get("/api/telemetry/chunk")
async def get_jsonl_chunk(
    filename: str = Query(..., description="Name of the JSONL file (can include subdirectory path)"),
    offset: int = Query(0, description="Line offset to start reading from"),
    limit: int = Query(100, description="Number of lines to read")
):
    if filename is None:
        return JSONResponse(status_code=400, content={"error": "Filename must be provided"})
    # Use public/telemetry directory and support subdirectories
    jsonl_dir = Path("public/telemetry")
    file_path = jsonl_dir / filename
    
    if not file_path.is_file() or not file_path.name.endswith('.jsonl'):
        return JSONResponse(status_code=404, content={"error": "File not found or not a .jsonl file"})
    
    chunk = []
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            for i, line in enumerate(f):
                if i < offset:
                    continue
                if i >= offset + limit:
                    break
                line = line.strip()
                if line:
                    try:
                        chunk.append(json.loads(line))
                    except Exception as e:
                        chunk.append({"error": f"Invalid JSON at line {i+1}", "line": line})
        return chunk
    except Exception as e:
        logger.error(f"Error reading JSONL file {filename}: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.get("/api/telemetry/list-files")
async def list_jsonl_files():
    """List available JSONL files with metadata (includes subdirectories)"""
    try:
        # Use public/telemetry directory and check subdirectories
        jsonl_dir = Path("public/telemetry")
        if not jsonl_dir.exists():
            return {"files": []}
        
        files = []
        # Use rglob to recursively search for .jsonl files in all subdirectories
        for file_path in jsonl_dir.rglob("*.jsonl"):
            # Get relative path from the telemetry directory
            relative_path = file_path.relative_to(jsonl_dir)
            
            try:
                stat = file_path.stat()
                files.append({
                    "name": str(relative_path),  # Include subdirectory path
                    "size": stat.st_size,
                    "size_mb": round(stat.st_size / (1024 * 1024), 2),
                    "last_modified": stat.st_mtime,
                    "last_modified_iso": datetime.fromtimestamp(stat.st_mtime).isoformat(),
                    "directory": str(relative_path.parent) if relative_path.parent != Path(".") else ""
                })
            except Exception as e:
                logger.warning(f"Error getting stats for {file_path}: {e}")
                # Still include the file but without metadata
                files.append({
                    "name": str(relative_path),
                    "size": 0,
                    "size_mb": 0,
                    "last_modified": 0,
                    "last_modified_iso": "",
                    "directory": str(relative_path.parent) if relative_path.parent != Path(".") else "",
                    "error": "Cannot access file metadata"
                })
        
        # Sort by name for consistent ordering
        files.sort(key=lambda x: x["name"])
        return {"files": files}
    except Exception as e:
        logger.error(f"Error listing JSONL files: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.post("/api/telemetry/files/load")
async def load_telemetry_file(filename: str = Query(..., description="Name of the telemetry file to load")):
    if filename is None:
        raise HTTPException(status_code=400, detail="Filename must be provided")
    try:
        # Use public/telemetry directory
        jsonl_dir = Path("public/telemetry")
        file_path = jsonl_dir / filename
        
        if not file_path.is_file():
            raise HTTPException(status_code=404, detail="File not found")
        
        if file_path.name.endswith('.jsonl'):
            # Extract sensor type from filename
            sensor_type = filename.replace('telemetry_data_', '').replace('.jsonl', '')
            if '_' in sensor_type:
                sensor_type = sensor_type.rsplit('_', 1)[0]
            
            # Read all data from the file
            telemetry_data = []
            with open(file_path, 'r', encoding='utf-8') as f:
                for line_num, line in enumerate(f, 1):
                    line = line.strip()
                    if line:
                        try:
                            data = json.loads(line)
                            # Add metadata
                            telemetry_entry = {
                                "sensor_id": sensor_type,
                                "sensor_name": telemetry_file_watcher.sensor_mapping.get(sensor_type, sensor_type),
                                "timestamp": data.get('timestamp', time.time()),
                                "data": data,
                                "data_type": telemetry_file_watcher.get_data_type(sensor_type),
                                "quality_score": 0.95,
                                "metadata": {
                                    "source": "loaded_file",
                                    "file": filename,
                                    "line_number": line_num,
                                    "file_timestamp": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
                                }
                            }
                            telemetry_data.append(telemetry_entry)
                        except json.JSONDecodeError as e:
                            logger.warning(f"Invalid JSON at line {line_num} in {filename}: {e}")
                            continue
            # Stream the data to connected WebSocket clients
            if telemetry_data:
                for entry in telemetry_data:
                    await telemetry_file_watcher.on_new_data(sensor_type, entry["data"])
            return {
                "message": f"Successfully loaded {len(telemetry_data)} data points from {filename}",
                "filename": filename,
                "sensor_type": sensor_type,
                "data_count": len(telemetry_data),
                "file_size": file_path.stat().st_size
            }
        elif file_path.name.endswith('.npy'):
            import numpy as np
            import math
            file_size = file_path.stat().st_size
            # Use memmap for large files
            try:
                arr = np.load(str(file_path), mmap_mode='r')
                shape = arr.shape
                dtype = str(arr.dtype)
                # Compute stats in chunks
                chunk_size = 1024 * 1024  # 1 million elements per chunk
                total = 0
                total_sq = 0
                min_val = None
                max_val = None
                count = 0
                for i in range(0, arr.size, chunk_size):
                    chunk = arr.flat[i:i+chunk_size]
                    chunk = np.array(chunk)
                    if chunk.size == 0:
                        continue
                    chunk_min = np.min(chunk)
                    chunk_max = np.max(chunk)
                    chunk_sum = np.sum(chunk)
                    chunk_sq_sum = np.sum(chunk ** 2)
                    if min_val is None or chunk_min < min_val:
                        min_val = chunk_min
                    if max_val is None or chunk_max > max_val:
                        max_val = chunk_max
                    total += chunk_sum
                    total_sq += chunk_sq_sum
                    count += chunk.size
                mean_val = float(total / count) if count > 0 else None
                std_val = float(np.sqrt(total_sq / count - (total / count) ** 2)) if count > 0 else None
                def safe_float(val):
                    if isinstance(val, float):
                        if math.isnan(val) or math.isinf(val):
                            return None
                    return float(val) if val is not None else None
                stats = {
                    "shape": shape,
                    "dtype": dtype,
                    "min_value": safe_float(min_val),
                    "max_value": safe_float(max_val),
                    "mean_value": safe_float(mean_val),
                    "std_value": safe_float(std_val),
                    "file_size": file_size
                }
            except Exception as e:
                logger.error(f"Error loading .npy file in chunks: {e}")
                raise HTTPException(status_code=500, detail=f"Failed to load .npy file in chunks: {str(e)}")
            return {
                "message": f"Successfully loaded .npy file {filename}",
                "filename": filename,
                "file_size": file_size,
                "stats": stats
            }
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type. Only .jsonl and .npy are supported.")
    except Exception as e:
        logger.error(f"Error loading telemetry file {filename}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to load telemetry file: {str(e)}")

@app.get("/api/npy/process")
async def process_npy_file(filename: str = Query(..., description="Name of the .npy file to process")):
    """Process a .npy file and return visualization data"""
    try:
        # Look for the file in the configured NPY directory, recursively
        npy_dir = get_data_directory("npy")
        # Recursively search for the file
        file_path = None
        for path in npy_dir.rglob(filename):
            if path.is_file():
                file_path = path
                break
        if not file_path:
            raise HTTPException(status_code=404, detail="File not found")
        # Load the .npy file
        data = np.load(str(file_path))
        
        # Check if data is empty or has invalid shape for visualization
        if data.size == 0:
            # Return a graceful response for empty arrays instead of throwing an error
            return {
                "filename": filename,
                "image_base64": None,
                "statistics": {
                    "shape": data.shape,
                    "dtype": str(data.dtype),
                    "min_value": None,
                    "max_value": None,
                    "mean_value": None,
                    "std_value": None,
                    "total_pixels": int(data.size),
                    "valid_pixels": 0,
                    "invalid_pixels": 0,
                    "file_size": file_path.stat().st_size,
                    "dimensions": data.ndim,
                    "is_empty": True,
                    "message": "Array is empty - no visualization available"
                },
                "success": True,
                "message": "File processed successfully but array is empty"
            }
        
        # Create visualization - handle different data types safely
        plt.figure(figsize=(8, 6))
        
        try:
            # Check if data type supports numerical operations for visualization
            if np.issubdtype(data.dtype, np.number):
                # For numerical data, mask out invalid values safely
                try:
                    masked_data = ma.masked_invalid(data)
                except Exception:
                    # If masking fails, use original data
                    masked_data = data
                
                if data.ndim == 1:
                    # For 1D arrays, create a line plot instead of image
                    plt.plot(data)
                    plt.title(f"1D Data Visualization: {filename}")
                    plt.xlabel("Index")
                    plt.ylabel("Value")
                elif data.ndim == 2:
                    # For 2D arrays, use imshow
                    im = plt.imshow(masked_data, cmap='plasma')
                    plt.colorbar(im, label="Value")
                    plt.title(f"2D Data Visualization: {filename}")
                else:
                    # For higher dimensions, show a slice or summary
                    if data.ndim == 3:
                        # Show middle slice for 3D data
                        middle_slice = data.shape[0] // 2
                        im = plt.imshow(data[middle_slice], cmap='plasma')
                        plt.colorbar(im, label="Value")
                        plt.title(f"3D Data Slice {middle_slice}: {filename}")
                    else:
                        # For higher dimensions, show statistics
                        plt.text(0.5, 0.5, f"Data shape: {data.shape}\nCannot visualize {data.ndim}D data directly", 
                                ha='center', va='center', transform=plt.gca().transAxes)
                        plt.title(f"Data Summary: {filename}")
            else:
                # For non-numerical data, show a summary
                plt.text(0.5, 0.5, f"Data type: {data.dtype}\nShape: {data.shape}\nNon-numerical data - no visualization available", 
                        ha='center', va='center', transform=plt.gca().transAxes)
                plt.title(f"Data Summary: {filename}")
        except Exception as e:
            # Fallback for any visualization issues
            logger.warning(f"Error creating visualization for {filename}: {e}")
            plt.text(0.5, 0.5, f"Error creating visualization\nData shape: {data.shape}\nData type: {data.dtype}", 
                    ha='center', va='center', transform=plt.gca().transAxes)
            plt.title(f"Visualization Error: {filename}")
        
        plt.axis('off')
        plt.tight_layout()
        
        # Convert plot to base64 string
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=150, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.getvalue()).decode()
        plt.close()
        
        # Get statistics about the data - handle different data types safely
        try:
            # Check if data type supports numerical operations
            if np.issubdtype(data.dtype, np.number):
                # For numerical data, filter out inf/nan values
                valid_data = data[~np.isinf(data) & ~np.isnan(data)]
                min_val = float(np.min(valid_data)) if len(valid_data) > 0 else None
                max_val = float(np.max(valid_data)) if len(valid_data) > 0 else None
                mean_val = float(np.mean(valid_data)) if len(valid_data) > 0 else None
                std_val = float(np.std(valid_data)) if len(valid_data) > 0 else None
                valid_pixels = int(len(valid_data))
                invalid_pixels = int(data.size - len(valid_data))
            else:
                # For non-numerical data (boolean, string, object), use all data
                valid_data = data.flatten()
                min_val = None
                max_val = None
                mean_val = None
                std_val = None
                valid_pixels = int(data.size)
                invalid_pixels = 0
        except Exception as e:
            # Fallback for any data type issues
            logger.warning(f"Error calculating statistics for {filename}: {e}")
            valid_data = data.flatten()
            min_val = None
            max_val = None
            mean_val = None
            std_val = None
            valid_pixels = int(data.size)
            invalid_pixels = 0
        
        stats = {
            "shape": data.shape,
            "dtype": str(data.dtype),
            "min_value": min_val,
            "max_value": max_val,
            "mean_value": mean_val,
            "std_value": std_val,
            "total_pixels": int(data.size),
            "valid_pixels": valid_pixels,
            "invalid_pixels": invalid_pixels,
            "file_size": file_path.stat().st_size,
            "dimensions": data.ndim,
            "is_empty": data.size == 0
        }
        
        return {
            "filename": filename,
            "image_base64": image_base64,
            "statistics": stats,
            "success": True
        }
        
    except Exception as e:
        logger.error(f"Error processing .npy file {filename}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process .npy file: {str(e)}")

def file_stream_generator(file_path, chunk_size=8192):
    with open(file_path, "rb") as f:
        while True:
            chunk = f.read(chunk_size)
            if not chunk:
                break
            yield chunk

@app.get("/api/npy/stream")
async def stream_npy_file(filename: str = Query(..., description="Name of the .npy file to stream")):
    """Stream a .npy file as binary data for large file support"""
    npy_dir = get_data_directory("npy")
    file_path = None
    for path in npy_dir.rglob(filename):
        if path.is_file():
            file_path = path
            break
    if not file_path:
        raise HTTPException(status_code=404, detail="File not found")
    return StreamingResponse(file_stream_generator(file_path), media_type="application/octet-stream")

@app.get("/api/npy/list")
async def list_npy_files():
    """List available .npy files"""
    try:
        npy_dir = get_data_directory("npy")
        if not npy_dir.exists():
            return {"files": []}
        
        files = []
        for file_path in npy_dir.rglob("*.npy"):
            try:
                stat = file_path.stat()
                files.append({
                    "name": str(file_path.relative_to(npy_dir)),
                    "size": stat.st_size,
                    "size_mb": round(stat.st_size / (1024 * 1024), 2),
                    "last_modified": stat.st_mtime,
                    "last_modified_iso": datetime.fromtimestamp(stat.st_mtime).isoformat()
                })
            except Exception as e:
                logger.warning(f"Error getting stats for {file_path}: {e}")
                files.append({
                    "name": str(file_path.relative_to(npy_dir)),
                    "size": 0,
                    "size_mb": 0,
                    "last_modified": 0,
                    "last_modified_iso": "",
                    "error": "Cannot access file metadata"
                })
        
        files.sort(key=lambda x: x["name"])
        return {"files": files}
        
    except Exception as e:
        logger.error(f"Error listing .npy files: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to list .npy files: {str(e)}")

def npy_json_stream_generator(file_path, chunk_size=1):
    import numpy as np
    arr = np.load(file_path, mmap_mode='r')
    if arr.ndim == 1:
        for i in range(0, arr.shape[0], chunk_size):
            chunk = arr[i:i+chunk_size]
            yield json.dumps(chunk.tolist()) + '\n'
    elif arr.ndim == 2:
        for i in range(0, arr.shape[0], chunk_size):
            chunk = arr[i:i+chunk_size, :]
            yield json.dumps(chunk.tolist()) + '\n'
    else:
        # For higher dimensions, stream as blocks of the first axis
        for i in range(0, arr.shape[0], chunk_size):
            chunk = arr[i:i+chunk_size]
            yield json.dumps(chunk.tolist()) + '\n'

@app.get("/api/npy/stream-json")
async def stream_npy_json(filename: str = Query(..., description="Name of the .npy file to stream as JSON"), chunk_size: int = 1):
    """Stream a .npy file as NDJSON (newline-delimited JSON), one row/block at a time."""
    npy_dir = get_data_directory("npy")
    file_path = None
    for path in npy_dir.rglob(filename):
        if path.is_file():
            file_path = path
            break
    if not file_path:
        raise HTTPException(status_code=404, detail="File not found")
    return StreamingResponse(npy_json_stream_generator(file_path, chunk_size), media_type="application/x-ndjson")

# Data Monitor endpoints
@app.get("/api/data-monitor/summary")
async def get_data_monitor_summary():
    """Get data monitor system summary"""
    try:
        summary = data_monitor_service.get_data_summary()
        return summary
    except Exception as e:
        logger.error(f"Error getting data monitor summary: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get data monitor summary: {str(e)}")

@app.get("/api/data-monitor/data-types")
async def get_available_data_types():
    """Get list of available data types"""
    try:
        data_types = data_monitor_service.get_available_data_types()
        return {"data_types": data_types}
    except Exception as e:
        logger.error(f"Error getting available data types: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get available data types: {str(e)}")

@app.get("/api/data-monitor/data/{data_type}")
async def get_cached_data(data_type: str, limit: int = 100):
    """Get cached data for a specific type"""
    try:
        data = data_monitor_service.get_cached_data(data_type, limit)
        return {"data_type": data_type, "data": data, "count": len(data)}
    except Exception as e:
        logger.error(f"Error getting cached data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get cached data: {str(e)}")

@app.post("/api/data-monitor/start")
async def start_data_monitoring():
    """Start data directory monitoring"""
    try:
        await data_monitor_service.start_monitoring()
        return {"status": "success", "message": "Data monitoring started"}
    except Exception as e:
        logger.error(f"Error starting data monitoring: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to start data monitoring: {str(e)}")

@app.post("/api/data-monitor/stop")
async def stop_data_monitoring():
    """Stop data directory monitoring"""
    try:
        await data_monitor_service.stop_monitoring()
        return {"status": "success", "message": "Data monitoring stopped"}
    except Exception as e:
        logger.error(f"Error stopping data monitoring: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to stop data monitoring: {str(e)}")

@app.get("/api/data-monitor/directory")
async def get_data_directory_info():
    """Get information about the monitored data directory"""
    try:
        from backend.config import get_data_directory
        isaac_sim_dir = get_data_directory("isaac_sim")
        telemetry_dir = get_data_directory("telemetry")
        
        # Get directory statistics
        def get_dir_stats(path):
            try:
                files = list(path.rglob("*"))
                total_size = sum(f.stat().st_size for f in files if f.is_file())
                return {
                    "path": str(path),
                    "exists": path.exists(),
                    "file_count": len([f for f in files if f.is_file()]),
                    "total_size_bytes": total_size,
                    "total_size_mb": round(total_size / (1024 * 1024), 2)
                }
            except Exception:
                return {"path": str(path), "exists": False, "error": "Cannot access directory"}
        
        return {
            "isaac_sim_directory": get_dir_stats(isaac_sim_dir),
            "telemetry_directory": get_dir_stats(telemetry_dir)
        }
    except Exception as e:
        logger.error(f"Error getting directory info: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get directory info: {str(e)}")

# Health check endpoint
@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "services": {
            "mbse": await digital_testbed_service.health_check(),
            "cameo": await cameo_service.health_check(),
            "doors": await doors_service.health_check(),
            "isaac_sim": await isaac_sim_service.get_simulation_status(),
            "telemetry": await telemetry_service.get_telemetry_summary()
        }
    }

# Test Case Management Routes
@app.post("/test-case")
async def create_test_case(
    test_case: TestCase,
    db = Depends(get_db)
):
    """Create a new test case"""
    try:
        db_test_case = TestCaseDB(
            id=test_case.id,
            project_id=getattr(test_case, 'project_id', None),
            name=test_case.name,
            description=test_case.description,
            type=test_case.type,
            status=test_case.status,
            requirements=json.dumps(test_case.requirements),
            components=json.dumps(test_case.components),
            artifacts=json.dumps(test_case.artifacts)
        )
        db.add(db_test_case)
        db.commit()
        db.refresh(db_test_case)
        
        logger.info(f"Created test case: {test_case.id}")
        return {"message": "Test case created successfully", "test_case_id": test_case.id}
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating test case: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create test case: {str(e)}")

@app.get("/test-case/{test_case_id}")
async def get_test_case(
    test_case_id: str,
    db = Depends(get_db)
):
    """Get a specific test case by ID"""
    try:
        db_test_case = db.query(TestCaseDB).filter(TestCaseDB.id == test_case_id).first()
        if not db_test_case:
            raise HTTPException(status_code=404, detail="Test case not found")
        
        # Convert back to Pydantic model
        test_case = TestCase(
            id=db_test_case.id,
            name=db_test_case.name,
            description=db_test_case.description,
            type=db_test_case.type,
            status=db_test_case.status,
            requirements=json.loads(db_test_case.requirements) if db_test_case.requirements else [],
            components=json.loads(db_test_case.components) if db_test_case.components else [],
            artifacts=json.loads(db_test_case.artifacts) if db_test_case.artifacts else []
        )
        
        return test_case
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving test case: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to retrieve test case: {str(e)}")

@app.get("/test-case")
async def list_test_cases(
    project_id: Optional[str] = None,
    status: Optional[str] = None,
    db = Depends(get_db)
):
    """List all test cases with optional filtering"""
    try:
        query = db.query(TestCaseDB)
        
        if project_id:
            query = query.filter(TestCaseDB.project_id == project_id)
        if status:
            query = query.filter(TestCaseDB.status == status)
        
        db_test_cases = query.all()
        
        test_cases = []
        for db_test_case in db_test_cases:
            test_case = TestCase(
                id=db_test_case.id,
                name=db_test_case.name,
                description=db_test_case.description,
                type=db_test_case.type,
                status=db_test_case.status,
                requirements=json.loads(db_test_case.requirements) if db_test_case.requirements else [],
                components=json.loads(db_test_case.components) if db_test_case.components else [],
                artifacts=json.loads(db_test_case.artifacts) if db_test_case.artifacts else []
            )
            test_cases.append(test_case)
        
        return test_cases
        
    except Exception as e:
        logger.error(f"Error listing test cases: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to list test cases: {str(e)}")

# Test Results Routes
@app.post("/results")
async def create_test_result(
    result: TestCaseResult,
    db = Depends(get_db)
):
    """Create a new test result"""
    try:
        db_result = TestResultDB(
            id=str(uuid.uuid4()),
            test_case_id=result.test_case_id,
            status=result.status,
            timestamp=result.timestamp,
            duration=result.duration,
            details=result.details,
            artifacts=json.dumps(result.artifacts)
        )
        db.add(db_result)
        db.commit()
        db.refresh(db_result)
        
        logger.info(f"Created test result: {db_result.id} for test case: {result.test_case_id}")
        return {"message": "Test result created successfully", "result_id": db_result.id}
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating test result: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create test result: {str(e)}")

@app.get("/results/{test_case_id}")
async def get_test_results(
    test_case_id: str,
    db = Depends(get_db)
):
    """Get all results for a specific test case"""
    try:
        db_results = db.query(TestResultDB).filter(TestResultDB.test_case_id == test_case_id).all()
        
        results = []
        for db_result in db_results:
            result = TestResult(
                id=db_result.id,
                test_case_id=db_result.test_case_id,
                status=db_result.status,
                timestamp=db_result.timestamp,
                duration=db_result.duration,
                details=db_result.details,
                artifacts=json.loads(db_result.artifacts) if db_result.artifacts else []
            )
            results.append(result)
        
        return results
        
    except Exception as e:
        logger.error(f"Error retrieving test results: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to retrieve test results: {str(e)}")

@app.get("/results")
async def list_all_results(
    status: Optional[str] = None,
    limit: int = 100,
    db = Depends(get_db)
):
    """List all test results with optional filtering"""
    try:
        query = db.query(TestResultDB)
        
        if status:
            query = query.filter(TestResultDB.status == status)
        
        db_results = query.limit(limit).all()
        
        results = []
        for db_result in db_results:
            result = TestResult(
                id=db_result.id,
                test_case_id=db_result.test_case_id,
                status=db_result.status,
                timestamp=db_result.timestamp,
                duration=db_result.duration,
                details=db_result.details,
                artifacts=json.loads(db_result.artifacts) if db_result.artifacts else []
            )
            results.append(result)
        
        return results
        
    except Exception as e:
        logger.error(f"Error listing test results: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to list test results: {str(e)}")

# Settings endpoints
@app.get("/api/settings")
def get_settings():
    return app_settings

@app.post("/api/settings")
def update_settings(new_settings: dict):
    app_settings.update(new_settings)
    save_settings(app_settings)
    return app_settings

# Update USD and recording endpoints to use app_settings

@app.get("/api/usd/list")
def list_usd_files():
    usd_dir = Path(app_settings["scenario_data_dir"])
    return [f.name for f in usd_dir.glob("*.usd")]

@app.get("/api/usd/{filename}")
def get_usd_file(filename: str):
    usd_dir = Path(app_settings["scenario_data_dir"])
    file_path = usd_dir / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(str(file_path))

@app.post("/api/usd/upload")
def upload_usd_file(file: UploadFile = File(...)):
    usd_dir = Path(app_settings["scenario_data_dir"])
    if file.filename is None:
        raise HTTPException(status_code=400, detail="Filename is required")
    file_path = usd_dir / file.filename
    with open(file_path, "wb") as f:
        f.write(file.file.read())
    return {"filename": file.filename}

@app.put("/api/usd/{filename}")
def update_usd_file(
    filename: str,
    params: dict = Body(...)
):
    if not USD_AVAILABLE:
        raise HTTPException(status_code=503, detail="USD library not available")
    
    usd_dir = Path(app_settings["scenario_data_dir"])
    file_path = usd_dir / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    if USD_AVAILABLE:
        stage = Usd.Stage.Open(str(file_path))
        # Example: params = {"sensor_path": "/World/LidarSensor", "range": 120, "fov": 90, "weather": {"temperature": 25, "humidity": 60}}
        sensor_prim = stage.GetPrimAtPath(params["sensor_path"])
        if "range" in params:
            sensor_prim.GetAttribute("range").Set(params["range"])
        if "fov" in params:
            sensor_prim.GetAttribute("horizontalFov").Set(params["fov"])
        # Weather block
        if "weather" in params:
            weather_prim = stage.GetPrimAtPath("/World/Weather")
            if not weather_prim.IsValid():
                weather_prim = stage.DefinePrim("/World/Weather")
            for k, v in params["weather"].items():
                attr = weather_prim.GetAttribute(k)
                if not attr.IsValid():
                    attr = weather_prim.CreateAttribute(k, Sdf.ValueTypeNames.Float)
                attr.Set(float(v))
        stage.GetRootLayer().Save()
    else:
        raise HTTPException(status_code=503, detail="USD library not available")
    return {"status": "updated"}

@app.get("/api/usd/{filename}/params")
def get_usd_params(filename: str, sensor_path: str = Query("/World/LidarSensor")):
    if not USD_AVAILABLE:
        raise HTTPException(status_code=503, detail="USD library not available")
    
    usd_dir = Path(app_settings["scenario_data_dir"])
    file_path = usd_dir / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    if USD_AVAILABLE:
        stage = Usd.Stage.Open(str(file_path))
        sensor_prim = stage.GetPrimAtPath(sensor_path)
        params = {}
        for attr in ["range", "horizontalFov"]:
            if sensor_prim.HasAttribute(attr):
                params[attr] = sensor_prim.GetAttribute(attr).Get()
        weather_prim = stage.GetPrimAtPath("/World/Weather")
        if weather_prim.IsValid() and weather_prim.HasAttribute("temperature"):
            params["temperature"] = weather_prim.GetAttribute("temperature").Get()
        return params
    else:
        raise HTTPException(status_code=503, detail="USD library not available")

# Recording data endpoints
from pathlib import Path

@app.get("/api/recordings/list")
def list_recordings():
    rec_dir = Path(app_settings["recording_data_dir"])
    return [f.name for f in rec_dir.glob("*") if f.is_file()]

@app.get("/api/recordings/{filename}")
def get_recording(filename: str):
    rec_dir = Path(app_settings["recording_data_dir"])
    file_path = rec_dir / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(str(file_path))

@app.post("/api/launch-isaacsim")
def launch_isaacsim():
    try:
        subprocess.Popen(
            [r"C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat"],
            shell=True
        )
        return {"status": "launched"}
    except Exception as e:
        return {"status": "error", "detail": str(e)}

# --- Kanban Board Models and Endpoints ---
class KanbanTask(BaseModel):
    id: int | None = None
    title: str
    description: str | None = None
    status: str
    assignee: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None

    class Config:
        from_attributes = True

from fastapi import Path as FastAPIPath

@app.get("/api/kanban/tasks", response_model=List[KanbanTask])
def get_kanban_tasks(db=Depends(get_db)):
    tasks = db.query(KanbanTaskDB).all()
    return tasks

@app.post("/api/kanban/tasks", response_model=KanbanTask)
def create_kanban_task(task: KanbanTask, db=Depends(get_db)):
    db_task = KanbanTaskDB(
        title=task.title,
        description=task.description,
        status=task.status,
        assignee=task.assignee
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@app.put("/api/kanban/tasks/{task_id}", response_model=KanbanTask)
def update_kanban_task(task_id: int = FastAPIPath(...), task: KanbanTask = Body(...), db=Depends(get_db)):
    db_task = db.query(KanbanTaskDB).filter(KanbanTaskDB.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db_task.title = task.title
    db_task.description = task.description
    db_task.status = task.status
    db_task.assignee = task.assignee
    db.commit()
    db.refresh(db_task)
    return db_task

@app.delete("/api/kanban/tasks/{task_id}")
def delete_kanban_task(task_id: int = FastAPIPath(...), db=Depends(get_db)):
    db_task = db.query(KanbanTaskDB).filter(KanbanTaskDB.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(db_task)
    db.commit()
    return {"detail": "Task deleted"}

# --- SYSML Document Models and Endpoints ---
class SysMLDocument(BaseModel):
    project_id: str
    feature: str | None = None
    content: dict
    updated_at: datetime | None = None
    class Config:
        from_attributes = True

@app.get("/api/sysml/{project_id}/{feature}", response_model=SysMLDocument)
def get_sysml_document(project_id: str, feature: str, db=Depends(get_db)):
    doc = db.query(SysMLDocumentDB).filter_by(project_id=project_id, feature=feature).first()
    if not doc:
        raise HTTPException(status_code=404, detail="SYSML document not found")
    return SysMLDocument(
        project_id=doc.project_id,
        feature=doc.feature,
        content=json.loads(doc.content),
        updated_at=doc.updated_at
    )

@app.post("/api/sysml/{project_id}/{feature}", response_model=SysMLDocument)
def save_sysml_document(project_id: str, feature: str, payload: dict = Body(...), db=Depends(get_db)):
    doc = db.query(SysMLDocumentDB).filter_by(project_id=project_id, feature=feature).first()
    now = datetime.utcnow()
    if doc:
        doc.content = json.dumps(payload["content"])
        doc.updated_at = now
    else:
        doc = SysMLDocumentDB(
            project_id=project_id,
            feature=feature,
            content=json.dumps(payload["content"]),
            updated_at=now
        )
        db.add(doc)
    db.commit()
    return SysMLDocument(
        project_id=doc.project_id,
        feature=doc.feature,
        content=json.loads(doc.content),
        updated_at=doc.updated_at
    )

# --- MBSE Tool Models and Endpoints ---
class MBSETool(BaseModel):
    id: int | None = None
    name: str
    type: str
    description: str | None = None
    use_case: str | None = None
    class Config:
        from_attributes = True

@app.get("/api/mbse/tools", response_model=List[MBSETool])
def get_mbse_tools(db=Depends(get_db)):
    return db.query(MBSEToolDB).all()

@app.post("/api/mbse/tools", response_model=MBSETool)
def create_mbse_tool(tool: MBSETool, db=Depends(get_db)):
    db_tool = MBSEToolDB(
        name=tool.name,
        type=tool.type,
        description=tool.description,
        use_case=tool.use_case
    )
    db.add(db_tool)
    db.commit()
    db.refresh(db_tool)
    return db_tool

@app.put("/api/mbse/tools/{tool_id}", response_model=MBSETool)
def update_mbse_tool(tool_id: int, tool: MBSETool, db=Depends(get_db)):
    db_tool = db.query(MBSEToolDB).filter(MBSEToolDB.id == tool_id).first()
    if not db_tool:
        raise HTTPException(status_code=404, detail="Tool not found")
    db_tool.name = tool.name
    db_tool.type = tool.type
    db_tool.description = tool.description
    db_tool.use_case = tool.use_case
    db.commit()
    db.refresh(db_tool)
    return db_tool

@app.delete("/api/mbse/tools/{tool_id}")
def delete_mbse_tool(tool_id: int, db=Depends(get_db)):
    db_tool = db.query(MBSEToolDB).filter(MBSEToolDB.id == tool_id).first()
    if not db_tool:
        raise HTTPException(status_code=404, detail="Tool not found")
    db.delete(db_tool)
    db.commit()
    return {"detail": "Tool deleted"}

# --- MBSE Tool Flow Models and Endpoints ---
class MBSEToolFlow(BaseModel):
    id: int | None = None
    project_id: str
    source_tool_id: int
    target_tool_id: int
    flow_data: dict | None = None
    updated_at: datetime | None = None
    class Config:
        from_attributes = True

@app.get("/api/mbse/flows", response_model=List[MBSEToolFlow])
def get_mbse_flows(project_id: str, db=Depends(get_db)):
    flows = db.query(MBSEToolFlowDB).filter(MBSEToolFlowDB.project_id == project_id).all()
    for f in flows:
        if f.flow_data:
            f.flow_data = json.loads(f.flow_data)
    return [MBSEToolFlow(
        id=f.id,
        project_id=f.project_id,
        source_tool_id=f.source_tool_id,
        target_tool_id=f.target_tool_id,
        flow_data=json.loads(f.flow_data) if f.flow_data else None,
        updated_at=f.updated_at
    ) for f in flows]

@app.post("/api/mbse/flows", response_model=MBSEToolFlow)
def create_mbse_flow(flow: MBSEToolFlow, db=Depends(get_db)):
    db_flow = MBSEToolFlowDB(
        project_id=flow.project_id,
        source_tool_id=flow.source_tool_id,
        target_tool_id=flow.target_tool_id,
        flow_data=json.dumps(flow.flow_data) if flow.flow_data else None
    )
    db.add(db_flow)
    db.commit()
    db.refresh(db_flow)
    return MBSEToolFlow(
        id=db_flow.id,
        project_id=db_flow.project_id,
        source_tool_id=db_flow.source_tool_id,
        target_tool_id=db_flow.target_tool_id,
        flow_data=json.loads(db_flow.flow_data) if db_flow.flow_data else None,
        updated_at=db_flow.updated_at
    )

@app.put("/api/mbse/flows/{flow_id}", response_model=MBSEToolFlow)
def update_mbse_flow(flow_id: int, flow: MBSEToolFlow, db=Depends(get_db)):
    db_flow = db.query(MBSEToolFlowDB).filter(MBSEToolFlowDB.id == flow_id).first()
    if not db_flow:
        raise HTTPException(status_code=404, detail="Flow not found")
    db_flow.project_id = flow.project_id
    db_flow.source_tool_id = flow.source_tool_id
    db_flow.target_tool_id = flow.target_tool_id
    db_flow.flow_data = json.dumps(flow.flow_data) if flow.flow_data else None
    db.commit()
    db.refresh(db_flow)
    return MBSEToolFlow(
        id=db_flow.id,
        project_id=db_flow.project_id,
        source_tool_id=db_flow.source_tool_id,
        target_tool_id=db_flow.target_tool_id,
        flow_data=json.loads(db_flow.flow_data) if db_flow.flow_data else None,
        updated_at=db_flow.updated_at
    )

@app.delete("/api/mbse/flows/{flow_id}")
def delete_mbse_flow(flow_id: int, db=Depends(get_db)):
    db_flow = db.query(MBSEToolFlowDB).filter(MBSEToolFlowDB.id == flow_id).first()
    if not db_flow:
        raise HTTPException(status_code=404, detail="Flow not found")
    db.delete(db_flow)
    db.commit()
    return {"detail": "Flow deleted"}

class Template(BaseModel):
    id: str
    title: str
    description: str = ""
    data: dict = {}
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True

@app.get("/api/templates", response_model=List[Template])
def get_templates(db=Depends(get_db)):
    templates = db.query(TemplateDB).all()
    result = []
    for tpl in templates:
        result.append(Template(
            id=tpl.id,
            title=tpl.title,
            description=tpl.description,
            data=json.loads(tpl.data) if tpl.data else {},
            created_at=tpl.created_at,
            updated_at=tpl.updated_at
        ))
    return result

@app.post("/api/templates", response_model=Template)
def create_template(template: Template, db=Depends(get_db)):
    tpl_db = TemplateDB(
        id=template.id,
        title=template.title,
        description=template.description,
        data=json.dumps(template.data),
        created_at=template.created_at or datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(tpl_db)
    db.commit()
    db.refresh(tpl_db)
    return Template(
        id=tpl_db.id,
        title=tpl_db.title,
        description=tpl_db.description,
        data=json.loads(tpl_db.data) if tpl_db.data else {},
        created_at=tpl_db.created_at,
        updated_at=tpl_db.updated_at
    )

@app.delete("/api/templates/{template_id}")
def delete_template(template_id: str, db=Depends(get_db)):
    tpl = db.query(TemplateDB).filter(TemplateDB.id == template_id).first()
    if not tpl:
        raise HTTPException(status_code=404, detail="Template not found")
    db.delete(tpl)
    db.commit()
    return {"detail": "Template deleted"}

# --- Workflow Progress Models and Endpoints ---
class WorkflowProgress(BaseModel):
    id: int | None = None
    user_id: str | None = None
    template_id: str
    current_step: str
    step_data: dict
    created_at: datetime | None = None
    updated_at: datetime | None = None
    class Config:
        orm_mode = True

@app.get("/api/workflow-progress", response_model=List[WorkflowProgress])
def get_workflow_progress(template_id: Optional[str] = None, user_id: Optional[str] = None, db=Depends(get_db)):
    query = db.query(WorkflowProgressDB)
    if template_id:
        query = query.filter(WorkflowProgressDB.template_id == template_id)
    if user_id:
        query = query.filter(WorkflowProgressDB.user_id == user_id)
    return [WorkflowProgress(
        id=wp.id,
        user_id=wp.user_id,
        template_id=wp.template_id,
        current_step=wp.current_step,
        step_data=json.loads(wp.step_data) if wp.step_data else {},
        created_at=wp.created_at,
        updated_at=wp.updated_at
    ) for wp in query.all()]

@app.post("/api/workflow-progress", response_model=WorkflowProgress)
def create_workflow_progress(progress: WorkflowProgress, db=Depends(get_db)):
    db_progress = WorkflowProgressDB(
        user_id=progress.user_id,
        template_id=progress.template_id,
        current_step=progress.current_step,
        step_data=json.dumps(progress.step_data) if progress.step_data else '{}'
    )
    db.add(db_progress)
    db.commit()
    db.refresh(db_progress)
    return WorkflowProgress(
        id=db_progress.id,
        user_id=db_progress.user_id,
        template_id=db_progress.template_id,
        current_step=db_progress.current_step,
        step_data=json.loads(db_progress.step_data) if db_progress.step_data else {},
        created_at=db_progress.created_at,
        updated_at=db_progress.updated_at
    )

@app.put("/api/workflow-progress/{progress_id}", response_model=WorkflowProgress)
def update_workflow_progress(progress_id: int, progress: WorkflowProgress, db=Depends(get_db)):
    db_progress = db.query(WorkflowProgressDB).filter(WorkflowProgressDB.id == progress_id).first()
    if not db_progress:
        raise HTTPException(status_code=404, detail="Workflow progress not found")
    db_progress.user_id = progress.user_id
    db_progress.template_id = progress.template_id
    db_progress.current_step = progress.current_step
    db_progress.step_data = json.dumps(progress.step_data) if progress.step_data else '{}'
    db.commit()
    db.refresh(db_progress)
    return WorkflowProgress(
        id=db_progress.id,
        user_id=db_progress.user_id,
        template_id=db_progress.template_id,
        current_step=db_progress.current_step,
        step_data=json.loads(db_progress.step_data) if db_progress.step_data else {},
        created_at=db_progress.created_at,
        updated_at=db_progress.updated_at
    )

@app.delete("/api/workflow-progress/{progress_id}")
def delete_workflow_progress(progress_id: int, db=Depends(get_db)):
    db_progress = db.query(WorkflowProgressDB).filter(WorkflowProgressDB.id == progress_id).first()
    if not db_progress:
        raise HTTPException(status_code=404, detail="Workflow progress not found")
    db.delete(db_progress)
    db.commit()
    return {"detail": "Workflow progress deleted"}

# --- Simulation Config Models and Endpoints ---
class SimulationConfig(BaseModel):
    id: int | None = None
    workflow_progress_id: int | None = None
    template_id: str | None = None
    tool_name: str
    config_data: dict
    attached_files: list = []
    created_at: datetime | None = None
    updated_at: datetime | None = None
    class Config:
        orm_mode = True

@app.get("/api/simulation-configs", response_model=List[SimulationConfig])
def get_simulation_configs(template_id: Optional[str] = None, workflow_progress_id: Optional[int] = None, db=Depends(get_db)):
    query = db.query(SimulationConfigDB)
    if template_id:
        query = query.filter(SimulationConfigDB.template_id == template_id)
    if workflow_progress_id:
        query = query.filter(SimulationConfigDB.workflow_progress_id == workflow_progress_id)
    return [SimulationConfig(
        id=sc.id,
        workflow_progress_id=sc.workflow_progress_id,
        template_id=sc.template_id,
        tool_name=sc.tool_name,
        config_data=json.loads(sc.config_data) if sc.config_data else {},
        attached_files=json.loads(sc.attached_files) if sc.attached_files else [],
        created_at=sc.created_at,
        updated_at=sc.updated_at
    ) for sc in query.all()]

@app.post("/api/simulation-configs", response_model=SimulationConfig)
def create_simulation_config(config: SimulationConfig, db=Depends(get_db)):
    db_config = SimulationConfigDB(
        workflow_progress_id=config.workflow_progress_id,
        template_id=config.template_id,
        tool_name=config.tool_name,
        config_data=json.dumps(config.config_data) if config.config_data else '{}',
        attached_files=json.dumps(config.attached_files) if config.attached_files else '[]'
    )
    db.add(db_config)
    db.commit()
    db.refresh(db_config)
    return SimulationConfig(
        id=db_config.id,
        workflow_progress_id=db_config.workflow_progress_id,
        template_id=db_config.template_id,
        tool_name=db_config.tool_name,
        config_data=json.loads(db_config.config_data) if db_config.config_data else {},
        attached_files=json.loads(db_config.attached_files) if db_config.attached_files else [],
        created_at=db_config.created_at,
        updated_at=db_config.updated_at
    )

@app.put("/api/simulation-configs/{config_id}", response_model=SimulationConfig)
def update_simulation_config(config_id: int, config: SimulationConfig, db=Depends(get_db)):
    db_config = db.query(SimulationConfigDB).filter(SimulationConfigDB.id == config_id).first()
    if not db_config:
        raise HTTPException(status_code=404, detail="Simulation config not found")
    db_config.workflow_progress_id = config.workflow_progress_id
    db_config.template_id = config.template_id
    db_config.tool_name = config.tool_name
    db_config.config_data = json.dumps(config.config_data) if config.config_data else '{}'
    db_config.attached_files = json.dumps(config.attached_files) if config.attached_files else '[]'
    db.commit()
    db.refresh(db_config)
    return SimulationConfig(
        id=db_config.id,
        workflow_progress_id=db_config.workflow_progress_id,
        template_id=db_config.template_id,
        tool_name=db_config.tool_name,
        config_data=json.loads(db_config.config_data) if db_config.config_data else {},
        attached_files=json.loads(db_config.attached_files) if db_config.attached_files else [],
        created_at=db_config.created_at,
        updated_at=db_config.updated_at
    )

@app.delete("/api/simulation-configs/{config_id}")
def delete_simulation_config(config_id: int, db=Depends(get_db)):
    db_config = db.query(SimulationConfigDB).filter(SimulationConfigDB.id == config_id).first()
    if not db_config:
        raise HTTPException(status_code=404, detail="Simulation config not found")
    db.delete(db_config)
    db.commit()
    return {"detail": "Simulation config deleted"}

@app.post("/api/artifacts/upload")
async def upload_artifact(file: UploadFile = File(...)):
    """Upload a general artifact file for MBSE workflow"""
    try:
        # Create artifacts directory if it doesn't exist
        artifacts_dir = Path("backend/static/artifacts")
        artifacts_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate unique filename to avoid conflicts
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{file.filename}"
        file_path = artifacts_dir / filename
        
        # Save the file
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        # Return file metadata
        return {
            "filename": filename,
            "original_name": file.filename,
            "size": len(content),
            "url": f"/static/artifacts/{filename}",
            "uploaded_at": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Error uploading artifact: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to upload file: {str(e)}")

@app.get("/api/artifacts/{filename}")
async def get_artifact(filename: str):
    """Get an artifact file"""
    artifacts_dir = Path("backend/static/artifacts")
    file_path = artifacts_dir / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(str(file_path))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080) 