@echo off
echo Setting up IsaacSim Data Working Directory...
echo.

REM Create the IsaacSim data directory
if not exist "isaacsim_data" (
    echo Creating isaacsim_data directory...
    mkdir isaacsim_data
    echo ✓ Created isaacsim_data directory
) else (
    echo ✓ isaacsim_data directory already exists
)

REM Create telemetry directory if it doesn't exist
if not exist "telemetry" (
    echo Creating telemetry directory...
    mkdir telemetry
    echo ✓ Created telemetry directory
) else (
    echo ✓ telemetry directory already exists
)

REM Create scenarios directory
if not exist "scenarios" (
    echo Creating scenarios directory...
    mkdir scenarios
    echo ✓ Created scenarios directory
) else (
    echo ✓ scenarios directory already exists
)

REM Create recordings directory
if not exist "recordings" (
    echo Creating recordings directory...
    mkdir recordings
    echo ✓ Created recordings directory
) else (
    echo ✓ recordings directory already exists
)

REM Set environment variables
echo Setting environment variables...
set ISAAC_SIM_DATA_DIR=./isaacsim_data
set TELEMETRY_DATA_DIR=./telemetry
set SCENARIO_DATA_DIR=./scenarios
set RECORDING_DATA_DIR=./recordings

echo ✓ Environment variables set:
echo   ISAAC_SIM_DATA_DIR=%ISAAC_SIM_DATA_DIR%
echo   TELEMETRY_DATA_DIR=%TELEMETRY_DATA_DIR%
echo   SCENARIO_DATA_DIR=%SCENARIO_DATA_DIR%
echo   RECORDING_DATA_DIR=%RECORDING_DATA_DIR%

echo.
echo Setup complete! The system is ready to receive IsaacSim data.
echo.
echo To start the system:
echo 1. Run: start-backend.bat
echo 2. Run: start-dev.bat
echo 3. Open http://localhost:8080 in your browser
echo 4. Navigate to the Dashboard to see the Data Monitor
echo.
echo The Data Monitor will automatically detect and process new files
echo in the isaacsim_data directory when IsaacSim writes data.
echo.
pause 