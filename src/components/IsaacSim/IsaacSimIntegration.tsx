import React, { useState, useEffect } from 'react'
import {
  Cpu,
  Play,
  Pause,
  Square,
  Settings,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Layers,
  Globe,
  Network,
  HardDrive,
  Activity,
  Zap,
  Eye,
  Download,
  Upload,
  Trash2,
  Plus,
  Minus,
  RotateCcw,
  Save,
  Loader2,
  Terminal,
  Database,
  Server,
  Wifi,
  WifiOff,
  Power,
  PowerOff,
  Monitor,
  BarChart3
} from 'lucide-react'
import {
  IsaacSimConfig,
  IsaacSimInstance,
  IsaacSimLog,
  IsaacSimExtension,
  USDMetadata,
  SimulationConfig,
  SensorConfig
} from '../../types/system-architecture'

// Extend Window interface to include IsaacSim properties
declare global {
  interface Window {
    __isaacsim_status_error_logged?: boolean
  }
}

interface IsaacSimIntegrationProps {
  className?: string
}

const IsaacSimIntegration: React.FC<IsaacSimIntegrationProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'config' | 'logs' | 'stages' | 'extensions'>('overview')
  const [simulationStatus, setSimulationStatus] = useState<'stopped' | 'starting' | 'running' | 'paused' | 'stopping' | 'error'>('stopped')
  const [selectedStage, setSelectedStage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [lastHeartbeat, setLastHeartbeat] = useState<string>('')
  const [selectedDirectory, setSelectedDirectory] = useState<string>('')
  const [isDirectoryDialogOpen, setIsDirectoryDialogOpen] = useState(false)
  const [isaacSimDirectory, setIsaacSimDirectory] = useState<string>('')

  // Mock data
  const mockIsaacSimInstance: IsaacSimInstance = {
    id: 'isaac-sim-001',
    config: {
      mode: 'headless',
      host: 'localhost',
      port: 8080,
      extensions: ['omni.isaac.sensor', 'omni.isaac.core', 'omni.isaac.ros_bridge'],
      pythonPath: '/usr/local/bin/python',
      workspacePath: '/workspace/isaac_sim'
    },
    status: 'running',
    processId: 12345,
    startTime: '2024-01-15T09:00:00Z',
    lastHeartbeat: new Date().toISOString(),
    logs: [
      {
        timestamp: '2024-01-15T10:30:00Z',
        level: 'info',
        message: 'Isaac Sim started successfully',
        source: 'omni.isaac.core'
      },
      {
        timestamp: '2024-01-15T10:30:01Z',
        level: 'info',
        message: 'Loading USD stage: /workspace/scenarios/urban_driving.usd',
        source: 'omni.isaac.core'
      },
      {
        timestamp: '2024-01-15T10:30:02Z',
        level: 'warning',
        message: 'Sensor configuration incomplete for sensor_id: radar-02',
        source: 'omni.isaac.sensor'
      }
    ]
  }

  const mockExtensions: IsaacSimExtension[] = [
    {
      name: 'omni.isaac.sensor',
      version: '2024.1.0',
      enabled: true,
      config: { sensorUpdateRate: 30, enableDebugMode: false }
    },
    {
      name: 'omni.isaac.core',
      version: '2024.1.0',
      enabled: true,
      config: { physicsSubsteps: 4, enableProfiling: true }
    },
    {
      name: 'omni.isaac.ros_bridge',
      version: '2024.1.0',
      enabled: true,
      config: { rosVersion: '2', enableTf: true }
    },
    {
      name: 'omni.isaac.range_sensor',
      version: '2024.1.0',
      enabled: false,
      config: { defaultRange: 100, enableVisualization: true }
    }
  ]

  const mockUSDFiles: USDMetadata[] = [
    {
      filePath: '/workspace/scenarios/urban_driving.usd',
      fileName: 'urban_driving.usd',
      fileSize: 52428800,
      lastModified: '2024-01-15T08:00:00Z',
      stageName: 'UrbanDrivingScenario',
      primCount: 2500,
      assetReferences: ['/assets/vehicles/car.usd', '/assets/buildings/building.usd'],
      dependencies: ['omni.isaac.sensor', 'omni.isaac.core']
    },
    {
      filePath: '/workspace/scenarios/highway_test.usd',
      fileName: 'highway_test.usd',
      fileSize: 31457280,
      lastModified: '2024-01-15T07:30:00Z',
      stageName: 'HighwayTestScenario',
      primCount: 1800,
      assetReferences: ['/assets/vehicles/truck.usd', '/assets/roads/highway.usd'],
      dependencies: ['omni.isaac.sensor', 'omni.isaac.core']
    },
    {
      filePath: '/workspace/scenarios/offroad_training.usd',
      fileName: 'offroad_training.usd',
      fileSize: 73400320,
      lastModified: '2024-01-15T06:45:00Z',
      stageName: 'OffroadTrainingScenario',
      primCount: 3200,
      assetReferences: ['/assets/terrain/rough_terrain.usd', '/assets/vehicles/atv.usd'],
      dependencies: ['omni.isaac.sensor', 'omni.isaac.core', 'omni.isaac.range_sensor']
    }
  ]

  const mockSimulationConfig: SimulationConfig = {
    id: 'sim-config-001',
    name: 'Urban Driving Test',
    description: 'Comprehensive urban driving scenario with multiple sensors',
    sensorConfigs: [
      {
        id: 'lidar-01',
        type: 'lidar',
        name: 'Front LiDAR',
        position: { x: 0, y: 0, z: 2.5 },
        orientation: { roll: 0, pitch: 0, yaw: 0 },
        parameters: { range: 100, resolution: 0.1, frequency: 10 },
        enabled: true
      },
      {
        id: 'camera-01',
        type: 'camera',
        name: 'Front Camera',
        position: { x: 0, y: 0, z: 2.0 },
        orientation: { roll: 0, pitch: -5, yaw: 0 },
        parameters: { resolution: '1920x1080', fps: 30, exposure: 0.1 },
        enabled: true
      }
    ],
    missionTimeline: [
      {
        id: 'mission-001',
        name: 'Urban Navigation',
        startTime: 0,
        duration: 300,
        events: [
          {
            id: 'event-001',
            type: 'spawn',
            timestamp: 0,
            parameters: { vehicleType: 'xm30', position: { x: 0, y: 0, z: 0 } }
          }
        ]
      }
    ],
    usdFileMetadata: mockUSDFiles[0],
    testParameters: { maxSpeed: 50, testDuration: 300, weather: 'clear' },
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    status: 'ready'
  }

  const formatFileSize = (bytes: number): string => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'text-green-500'
      case 'starting':
        return 'text-yellow-500'
      case 'stopping':
        return 'text-orange-500'
      case 'stopped':
        return 'text-red-500'
      case 'error':
        return 'text-red-500'
      default:
        return 'text-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <CheckCircle className="w-4 h-4" />
      case 'starting':
        return <Loader2 className="w-4 h-4 animate-spin" />
      case 'stopping':
        return <AlertTriangle className="w-4 h-4" />
      case 'stopped':
        return <Square className="w-4 h-4" />
      case 'error':
        return <AlertTriangle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-500'
      case 'warning':
        return 'text-yellow-500'
      case 'info':
        return 'text-blue-500'
      case 'debug':
        return 'text-gray-500'
      default:
        return 'text-gray-500'
    }
  }

  const handleSimulationControl = async (action: 'start' | 'pause' | 'resume' | 'stop') => {
    setIsLoading(true)
    try {
      let endpoint = ''
      switch (action) {
        case 'start':
          endpoint = '/api/isaac-sim/start'
          setSimulationStatus('starting')
          break
        case 'pause':
          endpoint = '/api/isaac-sim/pause'
          setSimulationStatus('paused')
          break
        case 'resume':
          endpoint = '/api/isaac-sim/resume'
          setSimulationStatus('running')
          break
        case 'stop':
          endpoint = '/api/isaac-sim/stop'
          setSimulationStatus('stopping')
          break
      }
      
      const response = await fetch(endpoint, { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        if (data.status === 'success') {
          // Check status after a delay to get updated state
          setTimeout(async () => {
            await checkIsaacSimStatus()
          }, 2000)
        } else {
          console.error(`Failed to ${action} Isaac Sim:`, data.message)
        }
      } else {
        console.error(`Failed to ${action} Isaac Sim`)
      }
    } catch (error) {
      console.error(`Error ${action}ing Isaac Sim:`, error)
    } finally {
      setIsLoading(false)
    }
  }

  const checkConnection = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/isaac-sim/check-running')
      if (response.ok) {
        const data = await response.json()
        setIsConnected(data.running)
        setLastHeartbeat(new Date().toLocaleTimeString())
      } else {
        setIsConnected(false)
      }
    } catch (error) {
      console.error('Error checking Isaac Sim connection:', error)
      setIsConnected(false)
    } finally {
      setIsLoading(false)
    }
  }

  const restartIsaacSim = async () => {
    setIsLoading(true)
    try {
      // Stop first
      await fetch('/api/isaac-sim/stop', { method: 'POST' })
      setSimulationStatus('stopping')
      
      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Start again
      const response = await fetch('/api/isaac-sim/start', { method: 'POST' })
      if (response.ok) {
        setSimulationStatus('starting')
        // Check status after a delay
        setTimeout(async () => {
          await checkIsaacSimStatus()
        }, 3000)
      }
    } catch (error) {
      console.error('Error restarting Isaac Sim:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const launchIsaacSim = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/launch-isaacsim', { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        if (data.status === 'launched') {
          alert('IsaacSim launch command sent!')
        } else {
          alert('Failed to launch IsaacSim: ' + (data.detail || 'Unknown error'))
        }
      } else {
        alert('Failed to launch IsaacSim (HTTP error)')
      }
    } catch (error) {
      alert('Error launching IsaacSim: ' + error)
    } finally {
      setIsLoading(false)
    }
  }

  const checkIsaacSimStatus = async () => {
    try {
      const response = await fetch('/api/isaac-sim/status')
      if (response.ok) {
        const data = await response.json()
        setSimulationStatus(data.status)
        setIsConnected(data.isaac_sim_running || false)
        setLastHeartbeat(new Date().toLocaleTimeString())
      } else {
        setIsConnected(false)
        setSimulationStatus('stopped')
      }
    } catch (error) {
      setIsConnected(false)
      setSimulationStatus('stopped')
      // Only log once per disconnect event
      if (!window.__isaacsim_status_error_logged) {
        console.warn('IsaacSim backend not reachable. Status polling paused until reconnected.')
        window.__isaacsim_status_error_logged = true
      }
    }
  }

  const handleDirectorySelect = async () => {
    try {
      const input = document.createElement('input')
      input.type = 'file'
      input.webkitdirectory = true
      input.multiple = true
      
      input.onchange = async (e) => {
        const target = e.target as HTMLInputElement
        if (target.files && target.files.length > 0) {
          const directory = target.files[0].webkitRelativePath.split('/')[0]
          setSelectedDirectory(directory)
          
          // Save the directory to backend
          try {
            const response = await fetch('/api/isaac-sim/set-directory', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ directory: directory })
            })
            
            if (response.ok) {
              console.log('Directory saved successfully')
            } else {
              console.error('Failed to save directory')
            }
          } catch (error) {
            console.error('Error saving directory:', error)
          }
        }
      }
      
      input.click()
    } catch (error) {
      console.error('Error selecting directory:', error)
    }
  }

  const loadSavedDirectory = async () => {
    try {
      const response = await fetch('/api/isaac-sim/get-directory')
      if (response.ok) {
        const data = await response.json()
        setSelectedDirectory(data.directory || '')
      }
    } catch (error) {
      console.error('Error loading saved directory:', error)
    }
  }

  const handleIsaacSimDirectorySelect = async () => {
    try {
      const input = document.createElement('input')
      input.type = 'file'
      input.webkitdirectory = true
      input.multiple = true
      
      input.onchange = async (e) => {
        const target = e.target as HTMLInputElement
        if (target.files && target.files.length > 0) {
          const directory = target.files[0].webkitRelativePath.split('/')[0]
          setIsaacSimDirectory(directory)
          
          // Save the IsaacSim directory to backend
          try {
            const response = await fetch('/api/isaac-sim/set-installation-directory', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ directory: directory })
            })
            
            if (response.ok) {
              console.log('IsaacSim directory saved successfully')
            } else {
              console.error('Failed to save IsaacSim directory')
            }
          } catch (error) {
            console.error('Error saving IsaacSim directory:', error)
          }
        }
      }
      
      input.click()
    } catch (error) {
      console.error('Error selecting IsaacSim directory:', error)
    }
  }

  const loadIsaacSimDirectory = async () => {
    try {
      const response = await fetch('/api/isaac-sim/get-installation-directory')
      if (response.ok) {
        const data = await response.json()
        setIsaacSimDirectory(data.directory || '')
      }
    } catch (error) {
      console.error('Error loading IsaacSim directory:', error)
    }
  }

  // Check status on component mount
  React.useEffect(() => {
    checkIsaacSimStatus()
    loadSavedDirectory()
    loadIsaacSimDirectory()
    // Set up periodic status checks
    const interval = setInterval(checkIsaacSimStatus, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className={`bg-foundry-900 border border-foundry-800 rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-foundry-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
              isConnected ? 'bg-green-600' : 'bg-red-600'
            }`}>
              {isConnected ? <Wifi className="w-4 h-4 text-white" /> : <WifiOff className="w-4 h-4 text-white" />}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foundry-100">IsaacSim Control</h2>
              <p className="text-sm text-foundry-400">
                {isConnected ? 'Connected to IsaacSim backend' : 'Disconnected from IsaacSim backend'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={checkConnection}
              disabled={isLoading}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={launchIsaacSim}
              disabled={isLoading || isConnected}
              className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              Launch IsaacSim
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-foundry-800">
        {[
          { id: 'overview', label: 'Overview', icon: <Monitor className="w-4 h-4" /> },
          { id: 'config', label: 'Configuration', icon: <Settings className="w-4 h-4" /> },
          { id: 'logs', label: 'Logs', icon: <FileText className="w-4 h-4" /> },
          { id: 'stages', label: 'USD Stages', icon: <Layers className="w-4 h-4" /> },
          { id: 'extensions', label: 'Extensions', icon: <Database className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-accent-400 border-b-2 border-accent-400'
                : 'text-foundry-400 hover:text-foundry-100'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-foundry-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-foundry-300">Backend Status</h3>
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
                </div>
                <p className={`text-lg font-semibold ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
                  {isConnected ? 'Connected' : 'Disconnected'}
                </p>
                {lastHeartbeat && (
                  <p className="text-xs text-foundry-500 mt-1">Last checked: {lastHeartbeat}</p>
                )}
              </div>

              <div className="bg-foundry-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-foundry-300">Simulation Status</h3>
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(simulationStatus).replace('text-', 'bg-')}`} />
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(simulationStatus)}
                  <p className={`text-lg font-semibold ${getStatusColor(simulationStatus)} capitalize`}>
                    {simulationStatus}
                  </p>
                </div>
              </div>

              <div className="bg-foundry-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-foundry-300">Process ID</h3>
                </div>
                <p className="text-lg font-semibold text-foundry-100">
                  {mockIsaacSimInstance.processId || 'N/A'}
                </p>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="bg-foundry-800 rounded-lg p-4">
              <h3 className="text-lg font-medium text-foundry-100 mb-4">Simulation Controls</h3>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleSimulationControl('start')}
                  disabled={isLoading || simulationStatus === 'running' || simulationStatus === 'starting'}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Start</span>
                </button>
                <button
                  onClick={() => handleSimulationControl('pause')}
                  disabled={isLoading || simulationStatus !== 'running'}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </button>
                <button
                  onClick={() => handleSimulationControl('stop')}
                  disabled={isLoading || simulationStatus === 'stopped'}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  <Square className="w-4 h-4" />
                  <span>Stop</span>
                </button>
                <button
                  onClick={restartIsaacSim}
                  disabled={isLoading}
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>

            {/* Troubleshooting Tips */}
            {!isConnected && (
              <div className="bg-red-900/20 border border-red-800 rounded-lg p-4">
                <h3 className="text-md font-semibold text-red-400 mb-2">Troubleshooting Tips:</h3>
                <ul className="text-sm text-foundry-400 list-disc pl-5 space-y-1">
                  <li>If you see <span className="text-foundry-100 font-semibold">Status unknown</span>, make sure the backend server is running and accessible.</li>
                  <li>If IsaacSim fails to launch, check your system resources and backend logs.</li>
                  <li><span className="text-foundry-100 font-semibold">Use View Logs</span> to see recent IsaacSim or backend messages.</li>
                  <li><span className="text-foundry-100 font-semibold">Try Restart IsaacSim</span> if it appears unresponsive.</li>
                  <li>For persistent issues, restart your machine and check network/firewall settings.</li>
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'config' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">IsaacSim Configuration</h3>
            <div className="bg-foundry-800 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Host</label>
                  <input
                    type="text"
                    value={mockIsaacSimInstance.config.host}
                    className="w-full bg-foundry-700 border border-foundry-600 rounded px-3 py-2 text-foundry-100"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Port</label>
                  <input
                    type="number"
                    value={mockIsaacSimInstance.config.port}
                    className="w-full bg-foundry-700 border border-foundry-600 rounded px-3 py-2 text-foundry-100"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Mode</label>
                  <input
                    type="text"
                    value={mockIsaacSimInstance.config.mode}
                    className="w-full bg-foundry-700 border border-foundry-600 rounded px-3 py-2 text-foundry-100"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Python Path</label>
                  <input
                    type="text"
                    value={mockIsaacSimInstance.config.pythonPath}
                    className="w-full bg-foundry-700 border border-foundry-600 rounded px-3 py-2 text-foundry-100"
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* IsaacSim Installation Directory */}
            <div className="bg-foundry-800 rounded-lg p-4">
              <h3 className="text-lg font-medium text-foundry-100 mb-4">IsaacSim Installation Directory</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Select IsaacSim Installation Directory</label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="text"
                      value={isaacSimDirectory}
                      placeholder="No IsaacSim directory selected"
                      className="flex-1 bg-foundry-700 border border-foundry-600 rounded px-3 py-2 text-foundry-100"
                      readOnly
                    />
                    <button
                      onClick={handleIsaacSimDirectorySelect}
                      className="px-4 py-2 bg-forgesim-teal hover:bg-teal-600 text-white rounded-lg transition-colors flex items-center space-x-2"
                    >
                      <HardDrive className="w-4 h-4" />
                      <span>Choose IsaacSim</span>
                    </button>
                  </div>
                  <p className="text-xs text-foundry-500 mt-2">
                    Select the directory where IsaacSim is installed (contains IsaacSim executable, extensions, etc.)
                  </p>
                </div>
                
                {isaacSimDirectory && (
                  <div className="bg-green-900/20 border border-green-800 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-green-400">IsaacSim directory: {isaacSimDirectory}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Data Directory Selection */}
            <div className="bg-foundry-800 rounded-lg p-4">
              <h3 className="text-lg font-medium text-foundry-100 mb-4">Data Directory</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Select Data Directory</label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="text"
                      value={selectedDirectory}
                      placeholder="No directory selected"
                      className="flex-1 bg-foundry-700 border border-foundry-600 rounded px-3 py-2 text-foundry-100"
                      readOnly
                    />
                    <button
                      onClick={handleDirectorySelect}
                      className="px-4 py-2 bg-forgesim-teal hover:bg-teal-600 text-white rounded-lg transition-colors flex items-center space-x-2"
                    >
                      <HardDrive className="w-4 h-4" />
                      <span>Choose Files</span>
                    </button>
                  </div>
                  <p className="text-xs text-foundry-500 mt-2">
                    Select the directory containing your IsaacSim data files (USD, telemetry, etc.)
                  </p>
                </div>
                
                {selectedDirectory && (
                  <div className="bg-green-900/20 border border-green-800 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-green-400">Directory selected: {selectedDirectory}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">IsaacSim Logs</h3>
            <div className="bg-foundry-800 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-foundry-700 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Timestamp</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Level</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Source</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-foundry-700">
                    {mockIsaacSimInstance.logs.map((log, index) => (
                      <tr key={index} className="hover:bg-foundry-750 transition-colors">
                        <td className="px-4 py-3">
                          <span className="text-sm text-foundry-400">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-sm font-medium ${getLogLevelColor(log.level)} capitalize`}>
                            {log.level}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-foundry-400">{log.source}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-foundry-100">{log.message}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stages' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">USD Stages</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockUSDFiles.map((usdFile, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                    selectedStage === usdFile.fileName
                      ? 'border-accent-500 bg-accent-500/10'
                      : 'border-foundry-700 bg-foundry-800 hover:border-foundry-600'
                  }`}
                  onClick={() => setSelectedStage(usdFile.fileName)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Layers className="w-4 h-4 text-accent-400" />
                      <span className="font-medium text-foundry-100">{usdFile.stageName}</span>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${selectedStage === usdFile.fileName ? 'bg-accent-400' : 'bg-gray-500'}`} />
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-foundry-400">File:</span>
                      <span className="text-foundry-100">{usdFile.fileName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foundry-400">Size:</span>
                      <span className="text-foundry-100">{formatFileSize(usdFile.fileSize)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foundry-400">Prims:</span>
                      <span className="text-foundry-100">{usdFile.primCount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foundry-400">Modified:</span>
                      <span className="text-foundry-100">
                        {new Date(usdFile.lastModified).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'extensions' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">Extensions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockExtensions.map((extension, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border transition-colors ${
                    extension.enabled
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-foundry-700 bg-foundry-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Database className="w-4 h-4 text-accent-400" />
                      <span className="font-medium text-foundry-100">{extension.name}</span>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${extension.enabled ? 'bg-green-400' : 'bg-gray-500'}`} />
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-foundry-400">Version:</span>
                      <span className="text-foundry-100">{extension.version}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foundry-400">Status:</span>
                      <span className={`font-medium ${extension.enabled ? 'text-green-400' : 'text-gray-400'}`}>
                        {extension.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default IsaacSimIntegration 