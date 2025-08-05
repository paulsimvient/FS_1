# PowerShell script to start the Digital Testbed Backend
Write-Host "Starting Digital Testbed Backend..." -ForegroundColor Green

# Activate virtual environment
if (Test-Path "backend\venv\Scripts\Activate.ps1") {
    Write-Host "Activating virtual environment..." -ForegroundColor Yellow
    & "backend\venv\Scripts\Activate.ps1"
}

# Install dependencies
if (Test-Path "backend\requirements.txt") {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    pip install -r backend\requirements.txt
}

# Start the backend server
Write-Host "Launching FastAPI backend on http://localhost:8080 ..." -ForegroundColor Green
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8080 