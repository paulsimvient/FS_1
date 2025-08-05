@echo off
echo Starting Digital Testbed Frontend...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing npm dependencies...
    npm install
)

REM Start the development server
echo Starting Vite development server...
echo Frontend will be available at: http://localhost:3000
echo.
npm run dev

pause 