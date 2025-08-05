@echo off
echo Launching Isaac Sim...
echo.

REM Set the Isaac Sim path
set ISAAC_SIM_PATH=C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat

REM Check if Isaac Sim exists
if not exist "%ISAAC_SIM_PATH%" (
    echo ERROR: Isaac Sim not found at %ISAAC_SIM_PATH%
    echo Please check the path and try again.
    pause
    exit /b 1
)

echo Found Isaac Sim at: %ISAAC_SIM_PATH%
echo.

REM Launch Isaac Sim in headless mode
echo Starting Isaac Sim in headless mode...
"%ISAAC_SIM_PATH%" --headless

echo.
echo Isaac Sim has been launched.
pause 