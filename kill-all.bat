@echo off
echo 🛑 Stopping All Digital Testbed Services
echo =======================================

echo Killing Python processes (Backend)...
taskkill /f /im python.exe 2>nul
taskkill /f /im pythonw.exe 2>nul

echo Killing Node.js processes (Frontend)...
taskkill /f /im node.exe 2>nul

echo Killing uvicorn processes...
taskkill /f /im uvicorn.exe 2>nul

echo Killing npm processes...
taskkill /f /im npm.cmd 2>nul

echo Killing any remaining processes on ports 8080...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8080') do taskkill /f /pid %%a 2>nul

echo.
echo ✅ All Digital Testbed services have been stopped.
echo.
pause 