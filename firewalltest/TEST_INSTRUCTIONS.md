# Firewall Test Instructions

This document explains how to run the firewall connection test on Windows PowerShell.

## Prerequisites

- Python 3.7+ installed
- PowerShell (Windows)
- Internet connection

## Setup and Running the Test

### Step 1: Navigate to the Project Directory
```powershell
cd C:\Users\pauls\Documents\Code\firewalltest
```

### Step 2: Create and Activate Virtual Environment
```powershell
python -m venv connection-test/backend/venv
connection-test/backend/venv/Scripts/activate
```

**Note**: You should see `(venv)` at the beginning of your prompt after activation.

### Step 3: Install Dependencies
```powershell
pip install -r connection-test/backend/requirements.txt
```

### Step 4: Start the Backend Server
```powershell
uvicorn connection-test.backend.main:app --host 0.0.0.0 --port 8080
```

The server will start and display:
```
INFO:     Started server process [XXXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8080 (Press CTRL+C to quit)
```

**Keep this terminal window open** - the server needs to keep running.

### Step 5: Run the Tests (in a new PowerShell window)

Open a new PowerShell window and navigate to the project directory:

```powershell
cd C:\Users\pauls\Documents\Code\firewalltest
```

#### Test 1: WebSocket Connection Test
```powershell
python connection-test/tests/test_websocket.py
```

**Expected Output:**
```
Connected to WebSocket
Received: Echo: hello
Received: heartbeat
Received: heartbeat
Closed connection
```

#### Test 2: Health Endpoint Test
```powershell
curl http://localhost:8080/health
```

**Expected Output:**
```
StatusCode        : 200
StatusDescription : OK
Content           : {"status":"ok"}
```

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
uvicorn connection-test.backend.main:app --host 0.0.0.0 --port 8081
```
Then update the test URLs accordingly.

### Virtual Environment Issues
If the virtual environment activation fails:
```powershell
# Try the full path:
& "connection-test/backend/venv/Scripts/Activate.ps1"

# Or use cmd instead:
cmd /c "connection-test/backend/venv/Scripts/activate.bat && powershell"
```

### Missing Dependencies
If you get import errors, ensure all dependencies are installed:
```powershell
pip install fastapi uvicorn websockets
```

## Test Results Interpretation

### ✅ Successful Test
- WebSocket connects and receives echo responses
- Health endpoint returns `{"status":"ok"}` with 200 status
- No connection timeouts or errors

### ❌ Failed Test
- Connection refused errors indicate firewall blocking
- Timeout errors suggest network connectivity issues
- Import errors indicate missing Python dependencies

## What the Test Does

1. **Backend Server**: Runs a FastAPI server with:
   - Health endpoint at `GET /health`
   - WebSocket endpoint at `ws://localhost:8080/ws`

2. **WebSocket Test**: 
   - Connects to WebSocket
   - Sends "hello" message
   - Receives echo response and heartbeat messages
   - Closes connection

3. **Health Test**:
   - Makes HTTP GET request to health endpoint
   - Verifies server is responding

## Stopping the Test

To stop the backend server, press `Ctrl+C` in the terminal where it's running.

## Alternative: One-Line Setup (Advanced)

For experienced users, you can run everything in sequence:
```powershell
python -m venv connection-test/backend/venv; connection-test/backend/venv/Scripts/activate; pip install -r connection-test/backend/requirements.txt; uvicorn connection-test.backend.main:app --host 0.0.0.0 --port 8080
```

**Note**: This is equivalent to the original command that failed due to `&&` syntax - PowerShell requires `;` as the command separator. 