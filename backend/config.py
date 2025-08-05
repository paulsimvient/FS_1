import os
import json
from typing import List
from pathlib import Path

class Settings:
    # Database Configuration
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./digital_testbed.db")
    
    # API Configuration
    API_HOST: str = os.getenv("API_HOST", "0.0.0.0")
    API_PORT: int = int(os.getenv("API_PORT", "8080"))
    
    # CORS Configuration
    CORS_ORIGINS: List[str] = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8080,http://127.0.0.1:8080").split(",")
    
    # Logging Configuration
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    
    # Service Configuration
    CAMEO_URL: str = os.getenv("CAMEO_URL", "http://localhost:8080")
    DOORS_URL: str = os.getenv("DOORS_URL", "http://localhost:8081")
    
    # Redis Configuration (for caching and sessions)
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379")
    
    # IsaacSim Data Configuration
    ISAAC_SIM_DATA_DIR: str = os.getenv("ISAAC_SIM_DATA_DIR", "./isaacsim_data")
    TELEMETRY_DATA_DIR: str = os.getenv("TELEMETRY_DATA_DIR", "./telemetry")
    SCENARIO_DATA_DIR: str = os.getenv("SCENARIO_DATA_DIR", "./scenarios")
    RECORDING_DATA_DIR: str = os.getenv("RECORDING_DATA_DIR", "./recordings")

# Persistent app settings for scenario/recording data directories
CONFIG_PATH = Path("backend/settings.json")
DEFAULTS = {
    "isaac_sim_data_dir": os.getenv("ISAAC_SIM_DATA_DIR", "./isaacsim_data"),
    "telemetry_data_dir": os.getenv("TELEMETRY_DATA_DIR", "./telemetry"),
    "npy_data_dir": os.getenv("NPY_DATA_DIR", "public/telemetry"),
    "scenario_data_dir": os.getenv("SCENARIO_DATA_DIR", "./scenarios"),
    "recording_data_dir": os.getenv("RECORDING_DATA_DIR", "./recordings"),
    "auto_monitor_data": True,
    "data_retention_days": 30,
    "max_file_size_mb": 1000
}

def load_settings():
    if CONFIG_PATH.exists():
        with open(CONFIG_PATH, "r") as f:
            return json.load(f)
    return DEFAULTS.copy()

def save_settings(settings):
    # Ensure the directory exists
    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(CONFIG_PATH, "w") as f:
        json.dump(settings, f, indent=2)

def get_data_directory(directory_type: str = "isaac_sim") -> Path:
    """Get the configured data directory path"""
    settings = load_settings()
    
    if directory_type == "isaac_sim":
        path = Path(settings.get("isaac_sim_data_dir", DEFAULTS["isaac_sim_data_dir"]))
    elif directory_type == "telemetry":
        path = Path(settings.get("telemetry_data_dir", DEFAULTS["telemetry_data_dir"]))
    elif directory_type == "npy":
        path = Path(settings.get("npy_data_dir", DEFAULTS["npy_data_dir"]))
    elif directory_type == "scenario":
        path = Path(settings.get("scenario_data_dir", DEFAULTS["scenario_data_dir"]))
    elif directory_type == "recording":
        path = Path(settings.get("recording_data_dir", DEFAULTS["recording_data_dir"]))
    else:
        path = Path(DEFAULTS["isaac_sim_data_dir"])
    
    # Create directory if it doesn't exist
    path.mkdir(parents=True, exist_ok=True)
    return path

# Global settings instance
settings = Settings() 