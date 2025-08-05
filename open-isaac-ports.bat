@echo off
echo 🔧 Isaac Sim RTC Port Configuration
echo ===================================
echo.
echo This script will open the required ports for Isaac Sim RTC:
echo • TCP/UDP 47995:48012
echo • TCP/UDP 49000:49007  
echo • TCP 49100
echo.

REM Check if PowerShell script exists
if not exist "open-isaac-ports.ps1" (
    echo ❌ PowerShell script 'open-isaac-ports.ps1' not found!
    echo Please ensure the script is in the same directory.
    pause
    exit /b 1
)

echo 🚀 Starting port configuration...
echo.

REM Run PowerShell script with execution policy bypass and admin privileges
powershell -ExecutionPolicy Bypass -File "open-isaac-ports.ps1"

echo.
echo ✅ Port configuration complete!
echo.
pause 