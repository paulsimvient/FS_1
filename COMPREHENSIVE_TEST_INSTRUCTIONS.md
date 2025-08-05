# Digital Testbed Comprehensive Test Instructions

This document provides step-by-step instructions for running all integration tests in the Digital Testbed project on Windows PowerShell.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Backend Server Setup](#backend-server-setup)
4. [Running Integration Tests](#running-integration-tests)
5. [Running Telemetry Tests](#running-telemetry-tests)
6. [Troubleshooting](#troubleshooting)
7. [Test Results Interpretation](#test-results-interpretation)

## Prerequisites

- **Python 3.7+** installed and accessible from command line
- **PowerShell** (Windows)
- **Git** (for cloning the repository)
- **Internet connection** for downloading dependencies

## Environment Setup

### Step 1: Navigate to Project Directory
```powershell
cd "C:\Users\pauls\Documents\Omniverse Projects\WebTests"
```

### Step 2: Create Virtual Environment
```powershell
python -m venv backend\venv
```

### Step 3: Activate Virtual Environment
```powershell
backend\venv\Scripts\Activate.ps1
```

**Expected Output**: You should see `(venv)` at the beginning of your PowerShell prompt.

### Step 4: Install Dependencies
```powershell
pip install -r backend\requirements.txt
```

**Expected Output**: Various packages being installed successfully.

## Backend Server Setup

### Step 1: Start the Backend Server
```powershell
uvicorn backend.main:app --host 0.0.0.0 --port 8080
```

**Expected Output**:
```
INFO:     Started server process [XXXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8080 (Press CTRL+C to quit)
```

**Important**: Keep this terminal window open - the server needs to keep running.

### Step 2: Verify Server is Running (Optional)
Open a new PowerShell window and test the health endpoint:
```powershell
curl http://localhost:8080/api/health
```

**Expected Output**:
```
StatusCode        : 200
StatusDescription : OK
Content           : {"status":"ok","services":{...}}
```

## Running Integration Tests

### Test 1: Complete Integration Test Suite

Open a **new PowerShell window** (keep the server running in the first window):

```powershell
# Navigate to project directory
cd "C:\Users\pauls\Documents\Omniverse Projects\WebTests"

# Activate virtual environment
backend\venv\Scripts\Activate.ps1

# Run the comprehensive integration test
python test_integrations.py
```

**Expected Output**:
```
🚀 Digital Testbed Integration Test Suite
==================================================
Testing against: http://localhost:8080
Timestamp: 2025-01-06T08:32:06.123456
==================================================

🔍 Testing Health Check...
✅ Health Check: PASSED
   Status: ok
   Services: ['isaac_sim', 'telemetry', 'cameo', 'mbse']

🤖 Testing Isaac Sim Integration...
✅ Isaac Sim Status: PASSED
   Status: running
   Current USD: test_scenario.usd
✅ USD Files: PASSED (5 files found)
   - test_scenario.usd
   - training_scenario.usd
   - validation_scenario.usd

📡 Testing Telemetry Integration...
✅ Telemetry Sensors: PASSED (6 sensors)
   🟢 gps: gps_data
   🟢 imu: imu_data
   🟢 lidar_front: lidar_data
   🟢 radar_front: radar_data
   🟢 camera_rgb: camera_data
   🟢 camera_depth: depth_data
✅ Sensor Data: PASSED (5 data points)

🏗️ Testing Cameo Integration...
✅ Cameo Models: PASSED (3 models)
   - XM30_System_Model (v1.2)
   - Test_Requirements_Model (v1.0)
   - Validation_Model (v1.1)

📋 Testing MBSE Endpoints...
✅ Projects: PASSED (2 projects)
   - xm30-project (active)
   - test-project (draft)
✅ Test Cases: PASSED (15 test cases)
   - GPS_Accuracy_Test (passed)
   - Lidar_Range_Test (running)
   - Camera_Calibration_Test (pending)

🔌 Testing WebSocket Connection...
✅ WebSocket: PASSED

==================================================
📊 TEST SUMMARY
==================================================
Tests Passed: 6/6
Success Rate: 100.0%
🎉 All tests passed! The Digital Testbed is ready for real-world integration.
```

### Test 2: Telemetry-Specific Tests

In the same PowerShell window (or a new one):

```powershell
# Run telemetry integration tests
python test_telemetry_integration.py
```

**Expected Output**:
```
🚀 Starting Telemetry Integration Tests
==================================================

🔍 Testing Telemetry API Endpoints...
✅ Available sensors: ['gps', 'imu', 'lidar_front', 'radar_front', 'camera_rgb', 'camera_depth']
✅ File stats: 12 files, 2048576 bytes
✅ Telemetry summary: {'total_sensors': 6, 'active_sensors': 6, 'data_points': 15420}

📁 Testing File Watcher...
✅ File watcher started successfully
✅ File watcher is monitoring 12 files

🔌 Testing WebSocket Connection...
✅ WebSocket connected successfully
✅ Subscribed to GPS telemetry data
📡 Received telemetry data #1: gps - 2025-01-06T08:32:06.123456
📡 Received telemetry data #2: gps - 2025-01-06T08:32:07.234567
📡 Received telemetry data #3: gps - 2025-01-06T08:32:08.345678
📡 Received telemetry data #4: gps - 2025-01-06T08:32:09.456789
📡 Received telemetry data #5: gps - 2025-01-06T08:32:10.567890
✅ Received 5 telemetry messages

==================================================
📊 Test Results Summary:
API Endpoints: ✅ PASS
File Watcher: ✅ PASS
WebSocket Streaming: ✅ PASS

🎉 All tests passed! Telemetry integration is working correctly.

📝 Next steps:
1. Open your browser and navigate to http://localhost:3001/telemetry-stream
2. You should see real-time telemetry data streaming from your JSONL files
3. The data will update automatically as new data is written to the files
```

## Alternative: Using Batch Files

The project includes convenient batch files for easier setup:

### Option 1: Start Backend Only
```powershell
.\start-backend.bat
```

### Option 2: Start Full Stack (Backend + Frontend)
```powershell
.\start-full-stack.bat
```

### Option 3: Start Development Environment
```powershell
.\start-dev.bat
```

## Troubleshooting

### PowerShell Syntax Issues

**Problem**: `&&` operators don't work in PowerShell
```powershell
# Wrong (bash syntax):
command1 && command2

# Correct (PowerShell syntax):
command1; command2
```

### Port Already in Use

**Problem**: Port 8080 is already occupied
```powershell
# Check what's using the port
netstat -ano | findstr :8080

# Kill the process (replace XXXX with the PID)
taskkill /PID XXXX /F

# Or use a different port
uvicorn backend.main:app --host 0.0.0.0 --port 8081
```

### Virtual Environment Issues

**Problem**: Virtual environment activation fails
```powershell
# Try the full path:
& "backend\venv\Scripts\Activate.ps1"

# Or use cmd instead:
cmd /c "backend\venv\Scripts\activate.bat && powershell"

# Or check if the venv exists:
if (Test-Path "backend\venv") {
    Write-Host "Virtual environment exists"
} else {
    Write-Host "Creating virtual environment..."
    python -m venv backend\venv
}
```

### Missing Dependencies

**Problem**: Import errors during test execution
```powershell
# Reinstall dependencies
pip install --upgrade -r backend\requirements.txt

# Install specific missing packages
pip install fastapi uvicorn websockets aiohttp requests
```

### WebSocket Connection Issues

**Problem**: WebSocket tests fail with connection errors
```powershell
# Check if the server is running
curl http://localhost:8080/api/health

# Check firewall settings
netsh advfirewall firewall show rule name=all | findstr "8080"

# Temporarily disable firewall for testing (be careful!)
netsh advfirewall set allprofiles state off
# Remember to re-enable after testing:
netsh advfirewall set allprofiles state on
```

### File Permission Issues

**Problem**: Cannot access telemetry files
```powershell
# Check file permissions
Get-Acl "telemetry\*" | Format-List

# Grant full permissions (be careful!)
icacls "telemetry" /grant "Everyone:(OI)(CI)F" /T
```

## Test Results Interpretation

### ✅ Successful Test Results

**Integration Test Success Indicators**:
- All 6 test categories show "✅ PASSED"
- Success rate is 100%
- No error messages or exceptions
- WebSocket connection established and responsive

**Telemetry Test Success Indicators**:
- API endpoints return 200 status codes
- File watcher starts successfully
- WebSocket receives telemetry data messages
- All 3 test categories pass

### ❌ Failed Test Results

**Common Failure Patterns**:

1. **Connection Refused Errors**:
   - Backend server not running
   - Wrong port number
   - Firewall blocking connections

2. **Import Errors**:
   - Virtual environment not activated
   - Missing Python dependencies
   - Wrong Python version

3. **Timeout Errors**:
   - Network connectivity issues
   - Server overloaded
   - WebSocket connection problems

4. **File Not Found Errors**:
   - Telemetry files missing
   - Wrong file paths
   - Permission issues

### 🔧 Partial Success Scenarios

**Some tests pass, others fail**:
- Check specific error messages for failed tests
- Verify individual service configurations
- Test components individually

## Advanced Testing

### Running Individual Test Components

```powershell
# Test only health endpoint
python -c "
import requests
response = requests.get('http://localhost:8080/api/health')
print(f'Status: {response.status_code}')
print(f'Response: {response.json()}')
"

# Test only WebSocket connection
python -c "
import asyncio
import websockets
import json

async def test_ws():
    async with websockets.connect('ws://localhost:8080/ws') as ws:
        await ws.send(json.dumps({'type': 'ping'}))
        response = await ws.recv()
        print(f'WebSocket response: {response}')

asyncio.run(test_ws())
"
```

### Continuous Testing

```powershell
# Run tests every 30 seconds
while ($true) {
    Write-Host "Running tests at $(Get-Date)..."
    python test_integrations.py
    Start-Sleep -Seconds 30
}
```

### Performance Testing

```powershell
# Test with multiple concurrent connections
python -c "
import asyncio
import aiohttp
import time

async def test_concurrent():
    start_time = time.time()
    async with aiohttp.ClientSession() as session:
        tasks = []
        for i in range(10):
            task = session.get('http://localhost:8080/api/health')
            tasks.append(task)
        responses = await asyncio.gather(*tasks)
    end_time = time.time()
    print(f'10 concurrent requests completed in {end_time - start_time:.2f} seconds')

asyncio.run(test_concurrent())
"
```

## Stopping the Tests

1. **Stop the backend server**: Press `Ctrl+C` in the terminal where the server is running
2. **Stop PowerShell**: Press `Ctrl+C` in any PowerShell windows running tests
3. **Kill all processes**: Use the provided `kill-all.bat` script:
   ```powershell
   .\kill-all.bat
   ```

## Next Steps After Successful Testing

1. **Access the Web Interface**: Open `http://localhost:3001` in your browser
2. **View Telemetry Stream**: Navigate to `http://localhost:3001/telemetry-stream`
3. **Check System Architecture**: Visit `http://localhost:3001/system-architecture`
4. **Run Live Simulation**: Go to `http://localhost:3001/live-simulation`

## Support and Documentation

- **Project README**: See `README.md` for project overview
- **API Documentation**: Available at `http://localhost:8080/docs` when server is running
- **Telemetry Integration**: See `TELEMETRY_INTEGRATION_README.md`
- **Isaac Sim Setup**: See `ISAAC_SIM_LAUNCHER_README.md`

---

**Note**: These instructions are specifically designed for Windows PowerShell. For other operating systems, replace PowerShell commands with their equivalents (bash for Linux/macOS). 