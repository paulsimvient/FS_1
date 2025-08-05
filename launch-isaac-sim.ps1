# Isaac Sim Launcher Script
# This script launches Isaac Sim and provides status feedback

param(
    [switch]$Headless = $true,
    [string]$UsdFile = "",
    [switch]$Verbose = $false
)

Write-Host "Isaac Sim Launcher" -ForegroundColor Cyan
Write-Host "==================" -ForegroundColor Cyan
Write-Host ""

# Set the Isaac Sim path
$IsaacSimPath = "C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat"

# Check if Isaac Sim exists
if (-not (Test-Path $IsaacSimPath)) {
    Write-Host "ERROR: Isaac Sim not found at $IsaacSimPath" -ForegroundColor Red
    Write-Host "Please check the path and try again." -ForegroundColor Yellow
    Read-Host "Press Enter to continue"
    exit 1
}

Write-Host "Found Isaac Sim at: $IsaacSimPath" -ForegroundColor Green
Write-Host ""

# Check if Isaac Sim is already running
$IsaacSimProcesses = Get-Process -Name "isaac-sim" -ErrorAction SilentlyContinue
if ($IsaacSimProcesses) {
    Write-Host "WARNING: Isaac Sim appears to be already running!" -ForegroundColor Yellow
    Write-Host "Process IDs: $($IsaacSimProcesses.Id -join ', ')" -ForegroundColor Yellow
    $response = Read-Host "Do you want to continue anyway? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Launch cancelled." -ForegroundColor Yellow
        exit 0
    }
}

# Build command arguments
$arguments = @()

if ($Headless) {
    $arguments += "--headless"
    Write-Host "Launching in headless mode..." -ForegroundColor Cyan
}

if ($UsdFile -and (Test-Path $UsdFile)) {
    $arguments += "--stage"
    $arguments += $UsdFile
    Write-Host "Loading USD file: $UsdFile" -ForegroundColor Cyan
}

# Launch Isaac Sim
Write-Host "Starting Isaac Sim..." -ForegroundColor Green
Write-Host "Command: $IsaacSimPath $($arguments -join ' ')" -ForegroundColor Gray

try {
    if ($Verbose) {
        # Launch with verbose output
        & $IsaacSimPath @arguments
    } else {
        # Launch in background
        Start-Process -FilePath $IsaacSimPath -ArgumentList $arguments -WindowStyle Hidden
        Write-Host "Isaac Sim launched successfully!" -ForegroundColor Green
        Write-Host "Check the Isaac Sim Control panel in the web app for status." -ForegroundColor Cyan
    }
} catch {
    Write-Host "ERROR: Failed to launch Isaac Sim" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Read-Host "Press Enter to continue"
    exit 1
}

Write-Host ""
Write-Host "Launch complete!" -ForegroundColor Green
if (-not $Verbose) {
    Read-Host "Press Enter to continue"
} 