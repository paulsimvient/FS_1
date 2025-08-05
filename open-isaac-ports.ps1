# Isaac Sim RTC Port Configuration Script
# This script opens the required ports for Isaac Sim Real-Time Communication

Write-Host "🔧 Opening Isaac Sim RTC Ports..." -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green

# Function to open a port range
function Open-PortRange {
    param(
        [int]$StartPort,
        [int]$EndPort,
        [string]$Protocol = "TCP"
    )
    
    for ($port = $StartPort; $port -le $EndPort; $port++) {
        try {
            # Check if rule already exists
            $existingRule = Get-NetFirewallRule -DisplayName "Isaac Sim RTC $Protocol $port" -ErrorAction SilentlyContinue
            
            if ($existingRule) {
                Write-Host "✅ Port $port ($Protocol) already configured" -ForegroundColor Yellow
            } else {
                # Create new firewall rule
                New-NetFirewallRule -DisplayName "Isaac Sim RTC $Protocol $port" `
                    -Direction Inbound `
                    -Protocol $Protocol `
                    -LocalPort $port `
                    -Action Allow `
                    -Profile Any `
                    -Description "Isaac Sim RTC communication port $port"
                
                Write-Host "✅ Opened port $port ($Protocol)" -ForegroundColor Green
            }
        }
        catch {
            Write-Host "❌ Failed to open port $port ($Protocol): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

# Function to open a single port
function Open-SinglePort {
    param(
        [int]$Port,
        [string]$Protocol = "TCP"
    )
    
    try {
        # Check if rule already exists
        $existingRule = Get-NetFirewallRule -DisplayName "Isaac Sim RTC $Protocol $Port" -ErrorAction SilentlyContinue
        
        if ($existingRule) {
            Write-Host "✅ Port $Port ($Protocol) already configured" -ForegroundColor Yellow
        } else {
            # Create new firewall rule
            New-NetFirewallRule -DisplayName "Isaac Sim RTC $Protocol $Port" `
                -Direction Inbound `
                -Protocol $Protocol `
                -LocalPort $Port `
                -Action Allow `
                -Profile Any `
                -Description "Isaac Sim RTC communication port $Port"
            
            Write-Host "✅ Opened port $Port ($Protocol)" -ForegroundColor Green
        }
    }
    catch {
        Write-Host "❌ Failed to open port $Port ($Protocol): $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")

if (-not $isAdmin) {
    Write-Host "⚠️  This script requires administrator privileges to configure firewall rules." -ForegroundColor Yellow
    Write-Host "Please run PowerShell as Administrator and try again." -ForegroundColor Yellow
    Write-Host "Press any key to exit..." -ForegroundColor Gray
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

Write-Host "🔐 Running with administrator privileges" -ForegroundColor Green

# Open TCP/UDP ports 47995:48012
Write-Host ''
Write-Host '📡 Opening ports 47995:48012 (TCP/UDP)...' -ForegroundColor Cyan
Open-PortRange -StartPort 47995 -EndPort 48012 -Protocol "TCP"
Open-PortRange -StartPort 47995 -EndPort 48012 -Protocol "UDP"

# Open TCP/UDP ports 49000:49007
Write-Host ''
Write-Host '📡 Opening ports 49000:49007 (TCP/UDP)...' -ForegroundColor Cyan
Open-PortRange -StartPort 49000 -EndPort 49007 -Protocol "TCP"
Open-PortRange -StartPort 49000 -EndPort 49007 -Protocol "UDP"

# Open TCP port 49100
Write-Host ''
Write-Host '📡 Opening port 49100 (TCP)...' -ForegroundColor Cyan
Open-SinglePort -Port 49100 -Protocol "TCP"

Write-Host ''
Write-Host '🎉 Isaac Sim RTC Port Configuration Complete!' -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host "The following ports are now open:" -ForegroundColor White
Write-Host '- TCP/UDP 47995:48012 (18 ports)' -ForegroundColor Gray
Write-Host '- TCP/UDP 49000:49007 (8 ports)' -ForegroundColor Gray
Write-Host '- TCP 49100 (1 port)' -ForegroundColor Gray
Write-Host ''
Write-Host 'Total: 54 ports configured for Isaac Sim RTC' -ForegroundColor White

Write-Host 'Press any key to exit...' -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown') 