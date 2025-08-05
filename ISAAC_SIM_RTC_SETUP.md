# Isaac Sim RTC Port Configuration Guide

This guide explains how to configure the required ports for Isaac Sim Real-Time Communication (RTC) to work with the Digital Testbed application.

## Required Ports

Isaac Sim RTC requires the following ports to be open:

| Port Range | Protocol | Purpose | Count |
|------------|----------|---------|-------|
| 47995:48012 | TCP/UDP | Main RTC communication | 18 ports |
| 49000:49007 | TCP/UDP | Secondary RTC communication | 8 ports |
| 49100 | TCP | Additional RTC service | 1 port |

**Total: 27 ports** (54 firewall rules including both TCP and UDP)

## Quick Setup

### Option 1: Automated Setup (Recommended)

1. **Run as Administrator**: Right-click on `open-isaac-ports.bat` and select "Run as administrator"
2. **Follow the prompts**: The script will automatically configure all required firewall rules
3. **Verify completion**: You should see a success message with port count

### Option 2: Manual PowerShell Setup

1. **Open PowerShell as Administrator**
2. **Navigate to project directory**
3. **Run the script**:
   ```powershell
   .\open-isaac-ports.ps1
   ```

## Manual Firewall Configuration

If you prefer to configure ports manually:

### Windows Firewall Rules

For each port range, create inbound rules:

1. **Open Windows Defender Firewall with Advanced Security**
2. **Right-click "Inbound Rules" → "New Rule"**
3. **Select "Port" → "Next"**
4. **Configure for each range**:
   - **TCP 47995-48012**: Allow inbound TCP connections
   - **UDP 47995-48012**: Allow inbound UDP connections
   - **TCP 49000-49007**: Allow inbound TCP connections
   - **UDP 49000-49007**: Allow inbound UDP connections
   - **TCP 49100**: Allow inbound TCP connection

### Command Line (Alternative)

You can also use `netsh` commands:

```cmd
# TCP ports 47995:48012
netsh advfirewall firewall add rule name="Isaac Sim RTC TCP 47995-48012" dir=in action=allow protocol=TCP localport=47995-48012

# UDP ports 47995:48012
netsh advfirewall firewall add rule name="Isaac Sim RTC UDP 47995-48012" dir=in action=allow protocol=UDP localport=47995-48012

# TCP ports 49000:49007
netsh advfirewall firewall add rule name="Isaac Sim RTC TCP 49000-49007" dir=in action=allow protocol=TCP localport=49000-49007

# UDP ports 49000:49007
netsh advfirewall firewall add rule name="Isaac Sim RTC UDP 49000-49007" dir=in action=allow protocol=UDP localport=49000-49007

# TCP port 49100
netsh advfirewall firewall add rule name="Isaac Sim RTC TCP 49100" dir=in action=allow protocol=TCP localport=49100
```

## Verification

### Check Port Status

After configuration, verify ports are open:

```powershell
# Check if ports are listening
netstat -an | findstr "47995\|48012\|49000\|49007\|49100"
```

### Test Connection

1. **Start Isaac Sim**
2. **Launch the Digital Testbed application**
3. **Navigate to Live Simulation page**
4. **Check the Isaac Sim RTC Connection status**

The connection status should show:
- ✅ **Connected to Isaac Sim** (green) - Ports configured correctly
- ⚠️ **Connection Error** (red) - Check Isaac Sim is running and ports are open

## Troubleshooting

### Common Issues

1. **"Access Denied" errors**
   - Ensure you're running as Administrator
   - Check Windows Defender Firewall is enabled

2. **Ports still blocked**
   - Verify firewall rules were created successfully
   - Check for conflicting antivirus software
   - Restart Isaac Sim after port configuration

3. **Connection timeout**
   - Ensure Isaac Sim is running and configured for RTC
   - Check network connectivity
   - Verify Isaac Sim RTC settings

### Reset Configuration

To remove all Isaac Sim RTC firewall rules:

```powershell
# Remove all Isaac Sim RTC rules
Get-NetFirewallRule -DisplayName "Isaac Sim RTC*" | Remove-NetFirewallRule
```

## Isaac Sim Configuration

Ensure Isaac Sim is configured for RTC:

1. **Enable RTC in Isaac Sim settings**
2. **Configure signaling server on port 3009**
3. **Set up WebRTC endpoints**
4. **Verify RTC service is running**

## Security Considerations

- These ports are for local development only
- Consider restricting to localhost (127.0.0.1) for production
- Monitor firewall logs for unexpected connections
- Regularly review and update firewall rules

## Support

If you encounter issues:

1. Check the Isaac Sim documentation for RTC setup
2. Verify all ports are properly configured
3. Review Windows Event Viewer for firewall-related errors
4. Test with a simple port scanner to verify accessibility

---

**Note**: This configuration is specific to Windows. For other operating systems, use the appropriate firewall management tools. 