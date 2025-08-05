Write-Host "Setting up IsaacSim Data Working Directory..." -ForegroundColor Green
Write-Host ""

# Create the IsaacSim data directory
if (-not (Test-Path "isaacsim_data")) {
    Write-Host "Creating isaacsim_data directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "isaacsim_data" | Out-Null
    Write-Host "✓ Created isaacsim_data directory" -ForegroundColor Green
} else {
    Write-Host "✓ isaacsim_data directory already exists" -ForegroundColor Green
}

# Create telemetry directory if it doesn't exist
if (-not (Test-Path "telemetry")) {
    Write-Host "Creating telemetry directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "telemetry" | Out-Null
    Write-Host "✓ Created telemetry directory" -ForegroundColor Green
} else {
    Write-Host "✓ telemetry directory already exists" -ForegroundColor Green
}

# Create scenarios directory
if (-not (Test-Path "scenarios")) {
    Write-Host "Creating scenarios directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "scenarios" | Out-Null
    Write-Host "✓ Created scenarios directory" -ForegroundColor Green
} else {
    Write-Host "✓ scenarios directory already exists" -ForegroundColor Green
}

# Create recordings directory
if (-not (Test-Path "recordings")) {
    Write-Host "Creating recordings directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "recordings" | Out-Null
    Write-Host "✓ Created recordings directory" -ForegroundColor Green
} else {
    Write-Host "✓ recordings directory already exists" -ForegroundColor Green
}

# Set environment variables
Write-Host "Setting environment variables..." -ForegroundColor Yellow
$env:ISAAC_SIM_DATA_DIR = "./isaacsim_data"
$env:TELEMETRY_DATA_DIR = "./telemetry"
$env:SCENARIO_DATA_DIR = "./scenarios"
$env:RECORDING_DATA_DIR = "./recordings"

Write-Host "✓ Environment variables set:" -ForegroundColor Green
Write-Host "  ISAAC_SIM_DATA_DIR=$env:ISAAC_SIM_DATA_DIR" -ForegroundColor Cyan
Write-Host "  TELEMETRY_DATA_DIR=$env:TELEMETRY_DATA_DIR" -ForegroundColor Cyan
Write-Host "  SCENARIO_DATA_DIR=$env:SCENARIO_DATA_DIR" -ForegroundColor Cyan
Write-Host "  RECORDING_DATA_DIR=$env:RECORDING_DATA_DIR" -ForegroundColor Cyan

Write-Host ""
Write-Host "Setup complete! The system is ready to receive IsaacSim data." -ForegroundColor Green
Write-Host ""
Write-Host "To start the system:" -ForegroundColor Yellow
Write-Host "1. Run: .\start-backend.ps1" -ForegroundColor White
Write-Host "2. Run: .\start-dev.sh (or npm run dev)" -ForegroundColor White
Write-Host "3. Open http://localhost:8080 in your browser" -ForegroundColor White
Write-Host "4. Navigate to the Dashboard to see the Data Monitor" -ForegroundColor White
Write-Host ""
Write-Host "The Data Monitor will automatically detect and process new files" -ForegroundColor Cyan
Write-Host "in the isaacsim_data directory when IsaacSim writes data." -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to continue" 