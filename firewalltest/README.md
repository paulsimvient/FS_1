# Minimal Connection Test Project

This project is designed to help debug WebSocket connection issues by providing a minimal, isolated environment for testing.

## Project Structure

```
connection-test/
├── backend/
│   ├── main.py (minimal FastAPI app)
│   ├── requirements.txt (minimal dependencies)
│   └── start.bat (startup script)
├── frontend/
│   └── test.html (minimal WebSocket client)
├── tests/
│   ├── test_websocket.py (Python test script)
│   └── test_connection.sh (bash test script)
```

## Setup Instructions

### 1. Python Virtual Environment Setup

```
cd connection-test/backend
python -m venv venv
venv\Scripts\activate  # On Windows
# or
source venv/bin/activate  # On Linux/Mac
```

### 2. Install Dependencies

```
pip install -r requirements.txt
```

### 3. Start Backend

```
# On Windows
start.bat
# Or manually
uvicorn main:app --host 0.0.0.0 --port 8080
```

### 4. Access Frontend

Open `connection-test/frontend/test.html` in your browser.

### 5. Run Tests

- Python WebSocket test:
  ```
  cd ../tests
  python test_websocket.py
  ```
- Bash connection test:
  ```
  ./test_connection.sh
  ```

### 6. Health Check

```
curl http://localhost:8080/health
```

## Troubleshooting
- Ensure port 8080 is not blocked by firewall or in use by another process.
- Check browser console for WebSocket errors.
- Use the provided test scripts to verify backend connectivity.

## Expected Behavior
- WebSocket connects and echoes messages.
- Heartbeat messages are sent every 5 seconds.
- Health endpoint returns 200 OK. 