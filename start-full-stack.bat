@echo off

echo Starting Digital Testbed Backend in a new window...
start "Backend" cmd /k "call backend\venv\Scripts\activate.bat && pip install -r backend\requirements.txt && uvicorn backend.main:app --reload --host 0.0.0.0 --port 8080"

echo.
echo Starting Digital Testbed Frontend in this window...
call npm run dev

echo.
echo Both backend and frontend have been started.
pause 