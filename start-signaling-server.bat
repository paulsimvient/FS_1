@echo off
echo 🚀 Starting Isaac Sim RTC Signaling Server
echo ==========================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

REM Check if required packages are installed
echo 📦 Checking dependencies...
python -c "import fastapi, uvicorn, websockets" >nul 2>&1
if errorlevel 1 (
    echo ❌ Missing required packages
    echo Installing dependencies...
    pip install fastapi uvicorn websockets
    if errorlevel 1 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
)

echo ✅ Dependencies OK
echo.

REM Start the signaling server
echo 🌐 Starting signaling server on port 3009...
echo.
python backend/isaac_sim_signaling.py

echo.
echo ✅ Signaling server stopped
pause 