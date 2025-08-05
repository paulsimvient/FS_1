@echo off
echo 🔄 Digital Testbed Full Stack Restart
echo =====================================
echo.

echo 🛑 Step 1: Stopping All Services
echo --------------------------------
echo Killing Python processes (Backend)...
taskkill /f /im python.exe 2>nul
taskkill /f /im pythonw.exe 2>nul

echo Killing Node.js processes (Frontend)...
taskkill /f /im node.exe 2>nul

echo Killing uvicorn processes...
taskkill /f /im uvicorn.exe 2>nul

echo Killing npm processes...
taskkill /f /im npm.cmd 2>nul

echo Killing any remaining processes on ports 8080 and 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8080') do taskkill /f /pid %%a 2>nul
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do taskkill /f /pid %%a 2>nul

echo.
echo ✅ All services stopped successfully.
echo.

echo 🚀 Step 2: Starting Backend Server
echo ----------------------------------
echo Starting Digital Testbed Backend in a new window...

REM Check if virtual environment exists
if exist "backend\venv\Scripts\activate.bat" (
    echo Virtual environment found, activating...
    start "Digital Testbed Backend" cmd /k "cd /d %~dp0 && call backend\venv\Scripts\activate.bat && echo Installing dependencies... && pip install -r backend\requirements.txt && echo Starting FastAPI backend on http://localhost:8080... && uvicorn backend.main:app --reload --host 0.0.0.0 --port 8080"
) else (
    echo Warning: Virtual environment not found at backend\venv\Scripts\activate.bat
    echo Starting backend without virtual environment...
    start "Digital Testbed Backend" cmd /k "cd /d %~dp0 && echo Installing dependencies... && pip install -r backend\requirements.txt && echo Starting FastAPI backend on http://localhost:8080... && uvicorn backend.main:app --reload --host 0.0.0.0 --port 8080"
)

echo Backend starting in new window...
echo.

echo ⏳ Waiting for backend to initialize...
timeout /t 3 /nobreak >nul

echo 🌐 Step 3: Starting Frontend Server
echo -----------------------------------
echo Starting Digital Testbed Frontend in this window...

REM Check if node_modules exists
if exist "node_modules" (
    echo Node modules found, starting frontend...
    call npm run dev
) else (
    echo Installing npm dependencies first...
    call npm install
    echo Starting frontend...
    call npm run dev
)

echo.
echo 🎉 Full stack restart complete!
echo.
echo 📋 Services Status:
echo    - Backend: http://localhost:8080 (in new window)
echo    - Frontend: http://localhost:3000 (this window)
echo    - Digital Thread: http://localhost:3001 (if needed)
echo.
echo Press any key to exit...
pause >nul 