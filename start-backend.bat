@echo off
echo Starting Digital Testbed Backend...
echo.

REM Check if virtual environment exists
if not exist "backend\venv" (
    echo Creating virtual environment...
    cd backend
    python -m venv venv
    cd ..
)

REM Activate virtual environment
echo Activating virtual environment...
call backend\venv\Scripts\activate.bat

REM Install dependencies
echo Installing dependencies...
cd backend
pip install -r requirements.txt

REM Set environment variables
set DATABASE_URL=sqlite:///./digital_testbed.db
set API_HOST=0.0.0.0
set API_PORT=8080
set CORS_ORIGINS=http://localhost:3000,http://localhost:8080

REM Start the server
echo Starting FastAPI server...
echo Server will be available at: http://localhost:8080
echo API documentation at: http://localhost:8080/docs
echo.
cd ..
python -m backend.main

pause 