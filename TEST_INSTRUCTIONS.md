# Digital Testbed - Test Instructions

This document explains how to run the Digital Testbed tests on Windows PowerShell.

## Prerequisites

- Python 3.7+ installed
- PowerShell (Windows)
- Node.js (for frontend tests)
- Internet connection

## Project Structure

```
WebTests/
├── backend/                 # FastAPI backend
│   ├── main.py             # Main application
│   ├── requirements.txt    # Python dependencies
│   ├── tests/              # Test files
│   └── venv/               # Virtual environment
├── src/                    # React frontend
├── start-backend.bat       # Backend launcher
└── start-dev.bat          # Full stack launcher
```

## Setup and Running the Tests

### Step 1: Navigate to the Project Directory
```powershell
cd "C:\Users\pauls\Documents\Omniverse Projects\WebTests"
```

### Step 2: Start the Backend Server

#### Option A: Using the Batch File (Recommended)
```powershell
.\start-backend.bat
```

#### Option B: Manual Setup
```powershell
# Activate virtual environment
backend\venv\Scripts\activate

# Install dependencies
pip install -r backend\requirements.txt

# Start the server
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8080
```

The server will start and display:
```
INFO:     Started server process [XXXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8080 (Press CTRL+C to quit)
```

**Keep this terminal window open** - the server needs to keep running.

### Step 3: Run the Backend Tests (in a new PowerShell window)

Open a new PowerShell window and navigate to the project directory:

```powershell
cd "C:\Users\pauls\Documents\Omniverse Projects\WebTests"
```

#### Test 1: WebSocket Connection Test
```powershell
python backend\tests\test_websocket_manager.py
```

#### Test 2: API Endpoints Test
```powershell
python backend\tests\test_api_endpoints.py
```

#### Test 3: MBSE Service Test
```powershell
python backend\tests\test_mbse_service.py
```

#### Test 4: Health Endpoint Test
```powershell
curl http://localhost:8080/health
```

**Expected Output:**
```
StatusCode        : 200
StatusDescription : OK
Content           : {"status":"ok"}
```

### Step 4: Run Frontend Tests (Optional)

#### Start the Frontend Development Server
```powershell
# In a new PowerShell window
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Available Test Files

### Backend Tests (`backend/tests/`)
- `test_api_endpoints.py` - Tests API endpoints
- `test_mbse_service.py` - Tests MBSE service functionality
- `test_websocket_manager.py` - Tests WebSocket connections

### Integration Tests
- `test_integrations.py` - Tests system integrations
- `test_telemetry_integration.py` - Tests telemetry data integration

## Troubleshooting

### PowerShell Syntax Issues
If you encounter errors with `&&` operators, remember that PowerShell uses `;` instead:
```powershell
# Wrong (bash syntax):
command1 && command2

# Correct (PowerShell syntax):
command1; command2
```

### Port Already in Use
If port 8080 is already in use, you can change the port:
```powershell
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8081
```

### Virtual Environment Issues
If the virtual environment activation fails:
```powershell
# Try the full path:
& "backend\venv\Scripts\Activate.ps1"

# Or use cmd instead:
cmd /c "backend\venv\Scripts\activate.bat && powershell"
```

### Missing Dependencies
If you get import errors, ensure all dependencies are installed:
```powershell
pip install -r backend\requirements.txt
```

### Frontend Issues
If the frontend fails to start:
```powershell
# Clear node modules and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

## Test Results Interpretation

### ✅ Successful Backend Test
- WebSocket connects and receives responses
- Health endpoint returns `{"status":"ok"}` with 200 status
- API endpoints respond correctly
- No connection timeouts or errors

### ❌ Failed Test
- Connection refused errors indicate server not running
- Timeout errors suggest network connectivity issues
- Import errors indicate missing Python dependencies
- 404/500 errors indicate API endpoint issues

## What the Tests Do

### Backend Tests
1. **WebSocket Test**: 
   - Connects to WebSocket endpoint
   - Sends test messages
   - Receives responses and heartbeat messages
   - Closes connection

2. **API Endpoints Test**:
   - Tests all API endpoints
   - Verifies correct responses
   - Tests error handling

3. **MBSE Service Test**:
   - Tests MBSE service functionality
   - Verifies data processing
   - Tests service integration

### Integration Tests
1. **System Integration Test**:
   - Tests communication between components
   - Verifies data flow
   - Tests error handling

2. **Telemetry Integration Test**:
   - Tests telemetry data processing
   - Verifies data streaming
   - Tests real-time updates

## Stopping the Tests

To stop the backend server, press `Ctrl+C` in the terminal where it's running.

To stop the frontend server, press `Ctrl+C` in the frontend terminal.

## Alternative: One-Line Setup (Advanced)

For experienced users, you can run everything in sequence:
```powershell
backend\venv\Scripts\activate; pip install -r backend\requirements.txt; uvicorn backend.main:app --reload --host 0.0.0.0 --port 8080
```

## Running All Tests

To run all tests at once:
```powershell
# Activate environment
backend\venv\Scripts\activate

# Run all tests
python -m pytest backend\tests\ -v
```

This will run all test files in the `backend/tests/` directory with verbose output.

## Continuous Integration

For automated testing, you can use:
```powershell
# Run tests with coverage
python -m pytest backend\tests\ --cov=backend --cov-report=html
```

This generates a coverage report in the `htmlcov/` directory. 