# Isaac Sim RTC Troubleshooting Guide

This guide helps you resolve common issues with Isaac Sim Real-Time Communication (RTC) setup.

## Quick Diagnosis

### Step 1: Check Signaling Server
1. **Start the signaling server**:
   ```bash
   # Windows (Command Prompt)
   start-signaling-server.bat
   
   # Windows (PowerShell)
   .\start-signaling-server.ps1
   ```

2. **Verify server is running**:
   - Open browser to: `http://localhost:3009/health`
   - Should return: `{"status": "healthy", "isaac_sim_connected": false, "frontend_clients": 0, "total_connections": 0}`

### Step 2: Check Port Configuration
1. **Run port configuration script**:
   ```bash
   # Windows (as Administrator)
   open-isaac-ports.bat
   ```

2. **Verify ports are open**:
   ```powershell
   # Check if ports are listening
   netstat -an | findstr "47995\|48012\|49000\|49007\|49100"
   ```

### Step 3: Check Frontend Connection
1. **Open browser console** (F12)
2. **Navigate to Live Simulation page**
3. **Look for WebSocket connection messages**

## Common Issues and Solutions

### Issue 1: "Failed to connect to Isaac Sim signaling server"

**Symptoms:**
- Frontend shows "Connection Error" (red)
- Browser console shows WebSocket connection failed

**Solutions:**
1. **Ensure signaling server is running**:
   ```bash
   python backend/isaac_sim_signaling.py
   ```

2. **Check if port 3009 is available**:
   ```powershell
   netstat -an | findstr "3009"
   ```

3. **Kill any existing process on port 3009**:
   ```powershell
   # Find process using port 3009
   netstat -ano | findstr "3009"
   # Kill the process (replace PID with actual process ID)
   taskkill /PID <PID> /F
   ```

### Issue 2: "Isaac Sim not connected"

**Symptoms:**
- Signaling server shows "Isaac Sim Disconnected"
- Frontend shows "Isaac Sim Disconnected" (red)

**Solutions:**
1. **Ensure Isaac Sim is running** with the scenario extension
2. **Check Isaac Sim extension logs** for connection errors
3. **Verify Isaac Sim can reach localhost:3009**

### Issue 3: Port Configuration Issues

**Symptoms:**
- Isaac Sim can't establish RTC connections
- Firewall blocking connections

**Solutions:**
1. **Run port configuration as Administrator**:
   ```bash
   # Right-click and "Run as administrator"
   open-isaac-ports.bat
   ```

2. **Manually verify firewall rules**:
   ```powershell
   # Check existing Isaac Sim rules
   Get-NetFirewallRule -DisplayName "Isaac Sim RTC*"
   ```

3. **Reset and reconfigure ports**:
   ```powershell
   # Remove all Isaac Sim rules
   Get-NetFirewallRule -DisplayName "Isaac Sim RTC*" | Remove-NetFirewallRule
   # Re-run configuration
   .\open-isaac-ports.ps1
   ```

### Issue 4: Python Dependencies Missing

**Symptoms:**
- Signaling server fails to start
- Import errors for fastapi, uvicorn, or websockets

**Solutions:**
1. **Install required packages**:
   ```bash
   pip install fastapi uvicorn websockets
   ```

2. **Check Python version** (requires 3.8+):
   ```bash
   python --version
   ```

3. **Use virtual environment**:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   pip install -r backend/requirements.txt
   ```

### Issue 5: WebRTC Connection Issues

**Symptoms:**
- Signaling works but no video stream
- ICE candidate errors

**Solutions:**
1. **Check browser WebRTC support**:
   - Open `chrome://webrtc-internals/` in Chrome
   - Look for connection errors

2. **Verify STUN/TURN servers** (if configured)
3. **Check network connectivity** between frontend and Isaac Sim

## Diagnostic Commands

### Check System Status
```powershell
# Check all Isaac Sim related processes
Get-Process | Where-Object {$_.ProcessName -like "*isaac*" -or $_.ProcessName -like "*python*"}

# Check all listening ports
netstat -an | findstr "LISTENING"

# Check firewall rules
Get-NetFirewallRule -DisplayName "Isaac Sim*" | Format-Table -AutoSize
```

### Test Network Connectivity
```powershell
# Test localhost connectivity
Test-NetConnection -ComputerName localhost -Port 3009

# Test specific Isaac Sim ports
Test-NetConnection -ComputerName localhost -Port 47995
Test-NetConnection -ComputerName localhost -Port 49000
Test-NetConnection -ComputerName localhost -Port 49100
```

### Check Logs
```powershell
# Check Windows Event Viewer for firewall events
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Windows Firewall With Advanced Security/Firewall'; StartTime=(Get-Date).AddMinutes(-10)} | Format-Table -AutoSize
```

## Complete Setup Verification

### 1. Prerequisites Check
- [ ] Python 3.8+ installed
- [ ] Required packages installed (`fastapi`, `uvicorn`, `websockets`)
- [ ] Administrator privileges available

### 2. Port Configuration
- [ ] Run `open-isaac-ports.bat` as Administrator
- [ ] Verify 54 firewall rules created
- [ ] Test port accessibility

### 3. Signaling Server
- [ ] Start signaling server: `start-signaling-server.bat`
- [ ] Verify server responds on `http://localhost:3009/health`
- [ ] Check server logs for errors

### 4. Isaac Sim Setup
- [ ] Isaac Sim running with scenario extension
- [ ] Extension connects to signaling server
- [ ] No connection errors in Isaac Sim logs

### 5. Frontend Connection
- [ ] Frontend connects to signaling server
- [ ] Shows "Connected to Signaling Server" (green)
- [ ] Shows "Isaac Sim Connected" when Isaac Sim is running

### 6. WebRTC Stream
- [ ] WebRTC offer/answer exchange works
- [ ] ICE candidates exchanged successfully
- [ ] Video stream displays in frontend

## Emergency Reset

If everything is broken, perform a complete reset:

```powershell
# 1. Stop all related processes
Get-Process | Where-Object {$_.ProcessName -like "*python*"} | Stop-Process -Force

# 2. Remove all Isaac Sim firewall rules
Get-NetFirewallRule -DisplayName "Isaac Sim RTC*" | Remove-NetFirewallRule

# 3. Clear any cached connections
netstat -an | findstr "3009\|47995\|49000\|49100"

# 4. Restart services in order:
#    a. Run open-isaac-ports.bat as Administrator
#    b. Start signaling server: start-signaling-server.bat
#    c. Start Isaac Sim with extension
#    d. Open frontend application
```

## Getting Help

If you're still experiencing issues:

1. **Collect diagnostic information**:
   - Screenshot of frontend connection status
   - Signaling server logs
   - Isaac Sim extension logs
   - Browser console errors
   - Output from diagnostic commands above

2. **Check system requirements**:
   - Windows 10/11
   - Python 3.8+
   - Isaac Sim 2023.1.1+
   - Modern browser with WebRTC support

3. **Common workarounds**:
   - Disable antivirus temporarily
   - Run as Administrator
   - Use different ports (modify configuration)
   - Check for conflicting services

---

**Note**: This troubleshooting guide is specific to Windows. For other operating systems, adapt the commands accordingly. 