# FS_1 - Clean Digital Testbed Repository

This is a cleaned version of the Digital Testbed project with all large JSON/JSONL files and build artifacts removed to create a smaller, more manageable repository.

## What Was Removed

- **Large JSON/JSONL files**: All telemetry data files and large JSON datasets
- **Node modules**: Complete `node_modules` directory (can be reinstalled with `npm install`)
- **Virtual environments**: Python virtual environment directories
- **Build artifacts**: `dist` directory and other build outputs
- **Package lock files**: `package-lock.json` (will be regenerated)
- **Cache directories**: `__pycache__` and other cache files
- **Large media files**: 3D models and large assets

## Current Repository Size

- **Total size**: ~45.68 MB
- **Files committed**: 398 files
- **Clean working tree**: No uncommitted changes

## Getting Started

### Prerequisites

1. **Node.js** (for frontend)
2. **Python 3.8+** (for backend)
3. **Git**

### Installation

1. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

2. **Set up Python virtual environment**:
   ```bash
   # Backend
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   
   # Root level (if needed)
   cd ..
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Start the application**:
   ```bash
   # Start backend
   cd backend
   python run.py
   
   # Start frontend (in another terminal)
   npm run dev
   ```

## Project Structure

```
FS_1/
├── backend/           # Python FastAPI backend
├── src/              # Main React frontend
├── src-digital-thread/ # Digital thread frontend variant
├── public/           # Static assets (Cesium, etc.)
├── firewalltest/     # Firewall testing utilities
├── isaacsim/        # Isaac Sim integration
└── docs/            # Documentation files
```

## Key Features

- **Digital Testbed**: Main application for system testing
- **Isaac Sim Integration**: Real-time simulation capabilities
- **Telemetry Processing**: Data collection and analysis
- **MBSE Tools**: Model-based systems engineering
- **3D Visualization**: Cesium-based mapping and visualization

## Development

- **Frontend**: React + TypeScript + Vite
- **Backend**: Python + FastAPI + SQLAlchemy
- **Database**: SQLite (digital_testbed.db)
- **3D Engine**: Cesium.js

## Notes

- Large data files are excluded via `.gitignore`
- Telemetry data should be stored externally
- Build artifacts are generated during development
- Virtual environments should be recreated locally

## Repository Information

- **Name**: FS_1
- **Type**: Clean development repository
- **Original**: WebTests project
- **Status**: Ready for development 