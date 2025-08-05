# Isaac Sim Launcher Integration

This document explains how to use the Isaac Sim launcher integration in the Digital Testbed application.

## Overview

The Isaac Sim integration allows you to:
- Launch Isaac Sim from the web application
- Monitor Isaac Sim status in real-time
- Control simulation (start, stop, pause, resume)
- Check if Isaac Sim is running
- Load USD files into Isaac Sim

## Prerequisites

1. **Isaac Sim Installation**: Ensure Isaac Sim is installed at:
   ```
   C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat
   ```

2. **Backend Server**: Make sure the backend server is running:
   ```bash
   # Windows
   start-backend.bat
   
   # Or manually
   cd backend
   python main.py
   ```

3. **Frontend Application**: Ensure the frontend is running:
   ```bash
   npm run dev
   ```

## Configuration

### Environment Variables

The Isaac Sim service uses the following environment variables:

- `ISAAC_SIM_PATH`: Path to Isaac Sim executable (default: `C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat`)
- `ISAAC_SIM_WORKSPACE`: Workspace directory for Isaac Sim (default: `./isaacsim`)
- `USD_STAGES_PATH`: Directory containing USD files (default: `./content`)

### Setting Environment Variables

**Windows (Command Prompt):**
```cmd
set ISAAC_SIM_PATH=C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat
```

**Windows (PowerShell):**
```powershell
$env:ISAAC_SIM_PATH = "C:\Users\pauls\Documents\Omniverse Projects\IsaacSim45\isaac-sim.bat"
```

## Usage

### 1. Web Application Interface

1. **Open the application**: Navigate to `http://localhost:8080`
2. **Go to Isaac Sim Control**: Find the Isaac Sim Control panel
3. **Check Status**: Click the refresh button to check if Isaac Sim is running
4. **Launch Isaac Sim**: Click "Launch IsaacSim" to start Isaac Sim
5. **Control Simulation**: Use the control buttons (Start, Pause, Stop, Restart)

### 2. Command Line Scripts

#### Batch File (Windows)
```cmd
launch-isaac-sim.bat
```

#### PowerShell Script (Windows)
```powershell
# Launch in headless mode (default)
.\launch-isaac-sim.ps1

# Launch with specific USD file
.\launch-isaac-sim.ps1 -UsdFile "path/to/scenario.usd"

# Launch with verbose output
.\launch-isaac-sim.ps1 -Verbose

# Launch in GUI mode
.\launch-isaac-sim.ps1 -Headless:$false
```

### 3. API Endpoints

The backend provides several API endpoints for Isaac Sim control:

#### Check if Isaac Sim is running
```bash
GET /api/isaac-sim/check-running
```

#### Get Isaac Sim status
```bash
GET /api/isaac-sim/status
```

#### Launch Isaac Sim
```bash
POST /api/isaac-sim/launch
```

#### Start Isaac Sim
```bash
POST /api/isaac-sim/start
```

#### Stop Isaac Sim
```bash
POST /api/isaac-sim/stop
```

#### Pause Isaac Sim
```bash
POST /api/isaac-sim/pause
```

#### Resume Isaac Sim
```bash
POST /api/isaac-sim/resume
```

#### Get available USD files
```bash
GET /api/isaac-sim/usd-files
```

#### Load USD stage
```bash
POST /api/isaac-sim/load-usd?usd_file=scenario.usd
```

## Features

### Real-time Status Monitoring
- Automatically detects if Isaac Sim is running
- Updates status every 5 seconds
- Shows connection status and last heartbeat

### Process Management
- Launches Isaac Sim as a managed process
- Handles Windows batch file execution
- Provides proper cleanup on shutdown

### Error Handling
- Validates Isaac Sim path before launching
- Provides detailed error messages
- Graceful fallback for missing executables

### Platform Support
- Windows: Uses `cmd /c` for batch file execution
- Unix-like: Direct executable execution
- Cross-platform process detection

## Troubleshooting

### Isaac Sim Not Found
**Error**: "Isaac Sim executable not found in any expected location"

**Solution**:
1. Verify Isaac Sim is installed at the expected path
2. Set the `ISAAC_SIM_PATH` environment variable
3. Check file permissions

### Launch Fails
**Error**: "Isaac Sim failed to start within timeout period"

**Solutions**:
1. Check system resources (CPU, memory)
2. Verify Isaac Sim dependencies are installed
3. Try launching manually to see error messages
4. Check backend logs for detailed error information

### Process Detection Issues
**Issue**: Status shows "running" but Isaac Sim isn't actually running

**Solutions**:
1. Use the "Check Connection" button to refresh status
2. Restart the backend server
3. Check if Isaac Sim processes are visible in Task Manager

### Permission Issues
**Error**: "Access denied" when launching

**Solutions**:
1. Run the application as Administrator
2. Check Isaac Sim file permissions
3. Ensure antivirus isn't blocking the launch

## Integration with Other Components

### Telemetry Integration
- Isaac Sim can output telemetry data to monitored directories
- Data is automatically processed by the telemetry service
- Real-time visualization available in the web interface

### USD File Management
- USD files can be uploaded through the web interface
- Automatic stage loading when launching Isaac Sim
- Support for multiple USD file formats

### WebSocket Communication
- Real-time status updates via WebSocket
- Live telemetry data streaming
- Interactive control from web interface

## Development

### Adding New Features
1. Extend the `IsaacSimService` class in `backend/services/isaac_sim_service.py`
2. Add new API endpoints in `backend/main.py`
3. Update the frontend component in `src/components/IsaacSim/IsaacSimIntegration.tsx`

### Testing
1. Use the provided scripts for manual testing
2. Check API endpoints with tools like curl or Postman
3. Monitor backend logs for debugging information

### Customization
- Modify the default Isaac Sim path in the service configuration
- Add custom extension configurations
- Implement additional sensor configurations

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review backend logs for error details
3. Verify Isaac Sim installation and configuration
4. Test with the provided command-line scripts 