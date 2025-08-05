# Isaac Sim RTC Signaling Server Startup Script

Write-Host "🚀 Starting Isaac Sim RTC Signaling Server" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Check if Python is available
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Python 3.8+ and try again" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if required packages are installed
Write-Host "📦 Checking dependencies..." -ForegroundColor Cyan
try {
    python -c "import fastapi, uvicorn, websockets" 2>$null
    Write-Host "✅ Dependencies OK" -ForegroundColor Green
} catch {
    Write-Host "❌ Missing required packages" -ForegroundColor Yellow
    Write-Host "Installing dependencies..." -ForegroundColor Cyan
    
    try {
        pip install fastapi uvicorn websockets
        Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""
Write-Host "🌐 Starting signaling server on port 3009..." -ForegroundColor Cyan
Write-Host ""

# Start the signaling server
try {
    python backend/isaac_sim_signaling.py
} catch {
    Write-Host "❌ Failed to start signaling server: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "✅ Signaling server stopped" -ForegroundColor Green
Read-Host "Press Enter to exit" 