import React from 'react';
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  Loader2, 
  Clock, 
  FileText, 
  Activity, 
  CheckCircle, 
  AlertTriangle,
  Play,
  Pause,
  Square,
  RefreshCw,
  Download,
  Eye,
  BarChart3,
  Settings
} from 'lucide-react'
import { testLocations } from '../data/testLocations';
import IsaacSimIntegration from '../components/IsaacSim/IsaacSimIntegration';

interface SimulationConfig {
  name: string
  description: string
  system: string
  environment: string
  threats: string[]
  stressors: string[]
  engine: string
}

interface TelemetryStatus {
  camera_rgb: boolean
  gps: boolean
  imu: boolean
  lidar_front: boolean
  radar_front: boolean
}

interface SimulationEvent {
  id: string
  timestamp: string
  type: 'info' | 'warning' | 'error' | 'success'
  message: string
}

interface TelemetryData {
  id: string
  timestamp: string
  sensor: string
  dataType: string
  value: any
  unit?: string
  status: 'received' | 'processing' | 'error'
}

export default function SimulationWait() {
  const navigate = useNavigate()
  const location = useLocation()
  const [simulationConfig, setSimulationConfig] = useState<SimulationConfig | null>(null)
  const [waitStatus, setWaitStatus] = useState<'waiting' | 'receiving' | 'ready' | 'error'>('waiting')
  const [telemetryStatus, setTelemetryStatus] = useState<TelemetryStatus>({
    camera_rgb: false,
    gps: false,
    imu: false,
    lidar_front: false,
    radar_front: false
  })
  const [events, setEvents] = useState<SimulationEvent[]>([])
  const [telemetryData, setTelemetryData] = useState<TelemetryData[]>([])
  const [elapsedTime, setElapsedTime] = useState(0)
  const [dataReceived, setDataReceived] = useState(0)

  // Add state for selectedDirectory and directoryError
  const [selectedDirectory, setSelectedDirectory] = useState<string | null>(null);
  const [directoryError, setDirectoryError] = useState<string | null>(null);
  const dirInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Remove directoryFiles, directoryError, dirInputRef, and file input logic.
  // 2. Remove locationOptions, selectedLocationId, and the 'Select Location for Data' dropdown.
  // 3. Only show the directory configuration panel with a button to set the telemetry directory (using a folder picker if possible).
  // 4. Clean up any related state and code.
  let selectedTestLocation = null;
  if (location.state?.selectedLocationId === 'fort_greely') {
    selectedTestLocation = testLocations.find(loc => loc.name.toLowerCase().includes('greely')) || null;
  } else if (location.state?.selectedLocationId === 'fort_morgan') {
    selectedTestLocation = testLocations.find(loc => loc.name.toLowerCase().includes('morgan')) || null;
  } else if (location.state?.selectedLocationId === 'grafenwoehr_gta') {
    selectedTestLocation = testLocations.find(loc => loc.name.toLowerCase().includes('grafenwöhr') || loc.name.toLowerCase().includes('gta')) || null;
  }

  // 1. Add React useRef for section anchors
  const telemetryDirRef = useRef<HTMLDivElement | null>(null);
  const simConfigRef = useRef<HTMLDivElement | null>(null);
  const telemetryStreamsRef = useRef<HTMLDivElement | null>(null);
  const eventsRef = useRef<HTMLDivElement | null>(null);
  const dataTableRef = useRef<HTMLDivElement | null>(null);
  const [showEvents, setShowEvents] = useState(true);
  const [showDataTable, setShowDataTable] = useState(true);

  // Get simulation config from navigation state
  useEffect(() => {
    if (location.state?.simulationConfig) {
      setSimulationConfig(location.state.simulationConfig)
    } else {
      // Fallback to mock data if no config provided
      setSimulationConfig({
        name: 'Urban Driving Test',
        description: 'Comprehensive urban driving scenario with multiple sensors',
        system: 'Digital Thread',
        environment: 'Urban Environment',
        threats: ['IED Detection', 'Ambush Scenario'],
        stressors: ['High Temperature', 'Dust Conditions'],
        engine: 'Isaac Sim'
      })
    }
  }, [location.state])

  // Simulate telemetry data monitoring
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1)
    }, 1000)

    // Simulate telemetry data arrival
    const telemetryTimer = setInterval(() => {
      const newStatus = { ...telemetryStatus }
      const sensors = Object.keys(newStatus) as (keyof TelemetryStatus)[]
      const randomSensor = sensors[Math.floor(Math.random() * sensors.length)]
      
      if (!newStatus[randomSensor]) {
        newStatus[randomSensor] = true
        setTelemetryStatus(newStatus)
        setDataReceived(prev => prev + 1)
        
        // Add event
        const newEvent: SimulationEvent = {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          type: 'success',
          message: `${randomSensor.replace('_', ' ').toUpperCase()} data stream established`
        }
        setEvents(prev => [newEvent, ...prev.slice(0, 9)]) // Keep last 10 events
      }
    }, 3000)

    // Simulate telemetry data packets
    const dataTimer = setInterval(() => {
      const sensors = Object.keys(telemetryStatus) as (keyof TelemetryStatus)[]
      const activeSensors = sensors.filter(sensor => telemetryStatus[sensor])
      
      if (activeSensors.length > 0) {
        const randomSensor = activeSensors[Math.floor(Math.random() * activeSensors.length)]
        const newTelemetryData = generateTelemetryData(randomSensor)
        setTelemetryData(prev => [newTelemetryData, ...prev.slice(0, 49)]) // Keep last 50 entries
      }
    }, 1000)

    // Check if all sensors are receiving data
    const checkComplete = setInterval(() => {
      const allReceiving = Object.values(telemetryStatus).every(status => status)
      if (allReceiving && waitStatus === 'waiting') {
        setWaitStatus('ready')
        const completeEvent: SimulationEvent = {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          type: 'success',
          message: 'All telemetry streams established - Simulation ready to launch'
        }
        setEvents(prev => [completeEvent, ...prev.slice(0, 9)])
      }
    }, 1000)

    return () => {
      clearInterval(timer)
      clearInterval(telemetryTimer)
      clearInterval(dataTimer)
      clearInterval(checkComplete)
    }
  }, [telemetryStatus, waitStatus])

  // --- Real Data Integration Placeholder ---
  // Replace this effect with your real data ingestion logic.
  // For example, connect to a WebSocket or poll an API that provides new telemetry data.
  // When new data arrives, call setTelemetryData(prev => [newData, ...prev.slice(0, 49)])
  // Example:
  // useEffect(() => {
  //   const ws = new WebSocket('ws://localhost:8080/telemetry-stream');
  //   ws.onmessage = (event) => {
  //     const newData = JSON.parse(event.data);
  //     setTelemetryData(prev => [newData, ...prev.slice(0, 49)]);
  //   };
  //   return () => ws.close();
  // }, []);

  const generateTelemetryData = (sensor: string): TelemetryData => {
    const timestamp = new Date().toLocaleTimeString()
    const dataTypes = {
      camera_rgb: ['image_frame', 'exposure', 'gain', 'white_balance'],
      gps: ['latitude', 'longitude', 'altitude', 'speed', 'heading'],
      imu: ['acceleration_x', 'acceleration_y', 'acceleration_z', 'gyro_x', 'gyro_y', 'gyro_z'],
      lidar_front: ['point_cloud', 'range', 'intensity', 'reflectivity'],
      radar_front: ['range', 'velocity', 'azimuth', 'elevation', 'signal_strength']
    }
    
    const units = {
      camera_rgb: { image_frame: 'pixels', exposure: 'ms', gain: 'dB', white_balance: 'K' },
      gps: { latitude: 'deg', longitude: 'deg', altitude: 'm', speed: 'm/s', heading: 'deg' },
      imu: { acceleration_x: 'm/s²', acceleration_y: 'm/s²', acceleration_z: 'm/s²', gyro_x: 'rad/s', gyro_y: 'rad/s', gyro_z: 'rad/s' },
      lidar_front: { point_cloud: 'points', range: 'm', intensity: 'counts', reflectivity: '%' },
      radar_front: { range: 'm', velocity: 'm/s', azimuth: 'deg', elevation: 'deg', signal_strength: 'dBm' }
    }
    
    const sensorDataTypes = dataTypes[sensor as keyof typeof dataTypes] || ['data']
    const dataType = sensorDataTypes[Math.floor(Math.random() * sensorDataTypes.length)]
    const unit = units[sensor as keyof typeof units]?.[dataType as keyof typeof units[keyof typeof units]]
    
    // Generate realistic values based on data type
    let value: any
    switch (dataType) {
      case 'image_frame':
        value = `${Math.floor(Math.random() * 1920)}x${Math.floor(Math.random() * 1080)}`
        break
      case 'latitude':
        value = (Math.random() * 180 - 90).toFixed(6)
        break
      case 'longitude':
        value = (Math.random() * 360 - 180).toFixed(6)
        break
      case 'altitude':
        value = (Math.random() * 1000).toFixed(2)
        break
      case 'speed':
        value = (Math.random() * 50).toFixed(2)
        break
      case 'heading':
        value = (Math.random() * 360).toFixed(2)
        break
      case 'acceleration_x':
      case 'acceleration_y':
      case 'acceleration_z':
        value = (Math.random() * 20 - 10).toFixed(3)
        break
      case 'gyro_x':
      case 'gyro_y':
      case 'gyro_z':
        value = (Math.random() * 2 - 1).toFixed(4)
        break
      case 'point_cloud':
        value = Math.floor(Math.random() * 100000)
        break
      case 'range':
        value = (Math.random() * 200).toFixed(2)
        break
      case 'intensity':
        value = Math.floor(Math.random() * 65535)
        break
      case 'reflectivity':
        value = (Math.random() * 100).toFixed(1)
        break
      case 'velocity':
        value = (Math.random() * 100 - 50).toFixed(2)
        break
      case 'azimuth':
      case 'elevation':
        value = (Math.random() * 360).toFixed(2)
        break
      case 'signal_strength':
        value = (Math.random() * 100 - 120).toFixed(1)
        break
      case 'exposure':
        value = (Math.random() * 100).toFixed(1)
        break
      case 'gain':
        value = (Math.random() * 20).toFixed(1)
        break
      case 'white_balance':
        value = Math.floor(Math.random() * 10000 + 2000)
        break
      default:
        value = Math.random().toFixed(4)
    }
    
    return {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp,
      sensor: sensor.replace('_', ' ').toUpperCase(),
      dataType,
      value,
      unit,
      status: 'received'
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getStatusColor = (status: 'waiting' | 'receiving' | 'ready' | 'error') => {
    switch (status) {
      case 'ready': return 'text-green-500'
      case 'receiving': return 'text-yellow-500'
      case 'error': return 'text-red-500'
      default: return 'text-blue-500'
    }
  }

  const getStatusIcon = (status: 'waiting' | 'receiving' | 'ready' | 'error') => {
    switch (status) {
      case 'ready': return <CheckCircle className="w-5 h-5" />
      case 'receiving': return <Activity className="w-5 h-5 animate-pulse" />
      case 'error': return <AlertTriangle className="w-5 h-5" />
      default: return <Loader2 className="w-5 h-5 animate-spin" />
    }
  }

  const handleLaunchSimulation = () => {
    navigate('/telemetry-stream', { 
      state: { 
        simulationConfig,
        telemetryStatus,
        fromWaitPage: true
      }
    })
  }

  const handleCancel = () => {
    navigate('/scenario-builder')
  }

  const handleClearTelemetry = () => {
    setTelemetryData([])
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />
      default: return <Activity className="w-4 h-4 text-blue-500" />
    }
  }

  const getSensorColor = (sensor: string) => {
    switch (sensor.toLowerCase()) {
      case 'camera rgb': return 'bg-blue-500'
      case 'gps': return 'bg-green-500'
      case 'imu': return 'bg-purple-500'
      case 'lidar front': return 'bg-orange-500'
      case 'radar front': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  // --- Sensor Icon and Badge ---
  const getSensorIcon = (sensor: string) => {
    switch (sensor.toLowerCase()) {
      case 'camera rgb': return <span aria-label="Camera" title="Camera RGB" className="inline-block align-middle mr-1">📷</span>;
      case 'gps': return <span aria-label="GPS" title="GPS" className="inline-block align-middle mr-1">📡</span>;
      case 'imu': return <span aria-label="IMU" title="IMU" className="inline-block align-middle mr-1">🧭</span>;
      case 'lidar front': return <span aria-label="LiDAR" title="LiDAR Front" className="inline-block align-middle mr-1">🟠</span>;
      case 'radar front': return <span aria-label="Radar" title="Radar Front" className="inline-block align-middle mr-1">🔴</span>;
      default: return <span className="inline-block align-middle mr-1">🔘</span>;
    }
  };

  const getSensorBadge = (sensor: string) => (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold mr-2 ${getSensorColor(sensor)} text-white`} style={{ minWidth: 60 }}>
      {getSensorIcon(sensor)}{sensor}
    </span>
  );

  useEffect(() => {
    if (dirInputRef.current) {
      (dirInputRef.current as any).webkitdirectory = true;
      (dirInputRef.current as any).mozdirectory = true;
    }
  }, []);

  return (
    <div className="min-h-screen bg-dashboard-bg p-6">
      {/* 2. Sticky top navigation bar */}
      <div className="sticky top-0 z-50 bg-dashboard-bg border-b border-dashboard-border py-2 px-6 flex gap-6 items-center shadow-sm">
        <a href="#telemetry-dir" className="text-accent-400 font-semibold hover:underline" onClick={e => {e.preventDefault();telemetryDirRef.current?.scrollIntoView({behavior:'smooth'});}}>Telemetry Directory</a>
        <a href="#sim-config" className="text-accent-400 font-semibold hover:underline" onClick={e => {e.preventDefault();simConfigRef.current?.scrollIntoView({behavior:'smooth'});}}>Simulation Config</a>
        <a href="#telemetry-streams" className="text-accent-400 font-semibold hover:underline" onClick={e => {e.preventDefault();telemetryStreamsRef.current?.scrollIntoView({behavior:'smooth'});}}>Telemetry Streams</a>
        <a href="#events" className="text-accent-400 font-semibold hover:underline" onClick={e => {e.preventDefault();eventsRef.current?.scrollIntoView({behavior:'smooth'});}}>Events</a>
        <a href="#data-table" className="text-accent-400 font-semibold hover:underline" onClick={e => {e.preventDefault();dataTableRef.current?.scrollIntoView({behavior:'smooth'});}}>Data Table</a>
      </div>
      {/* Telemetry Directory Selection Section */}
      <div ref={telemetryDirRef} id="telemetry-dir" className="max-w-6xl mx-auto mb-10">
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 shadow-lg relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-dashboard-text">Telemetry Data Directory</h2>
              <p className="text-base text-dashboard-text-secondary">Configure where the app will look for telemetry data</p>
            </div>
            <button
              onClick={() => {
                dirInputRef.current?.click();
              }}
              className="px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg text-sm font-medium transition-colors mb-2"
            >
              Set Telemetry Directory
            </button>
            <input
              type="file"
              ref={dirInputRef}
              style={{ display: 'none' }}
              onChange={e => {
                if (e.target.files && e.target.files.length > 0) {
                  const firstFile = e.target.files[0];
                  let folderName = 'Selected Directory';
                  if (firstFile && 'webkitRelativePath' in firstFile) {
                    const path = (firstFile as any).webkitRelativePath;
                    folderName = path.split('/')[0];
                  }
                  if (folderName.toLowerCase() !== 'telemetry') {
                    setDirectoryError("Please select a folder named 'telemetry' (e.g., C:\\telemetry or /telemetry).");
                    setSelectedDirectory(null);
                  } else {
                    setSelectedDirectory(folderName);
                    setDirectoryError(null);
                  }
                }
              }}
            />
            {directoryError && <div className="text-red-500 text-xs font-semibold mt-2">{directoryError}</div>}
          </div>
          <div className="mb-4 p-3 bg-dashboard-bg rounded-lg border border-dashboard-border">
            <div className="text-dashboard-text font-medium text-lg">
              {selectedDirectory ? (
                <>Selected Data Directory: <span className="font-mono font-bold text-accent-400">{selectedDirectory}</span></>
              ) : (
                <>Default Data Directory: <span className="font-mono font-bold text-accent-400">./telemetry</span> <span className="text-dashboard-text-secondary text-xs">(Click "Set Telemetry Directory" to change)</span></>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* IsaacSim Launcher and Simulation Status (remove Integration Architecture) */}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* IsaacSim Control/Launcher */}
        <div className="bg-dashboard-panel border border-dashboard-border rounded-lg p-6 mb-8">
          <IsaacSimIntegration />
        </div>
        {/* The rest of the simulation wait/launcher UI remains unchanged */}

        {/* Simulation Configuration */}
        <div ref={simConfigRef} id="sim-config" className="max-w-6xl mx-auto mb-10">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-dashboard-text mb-4">Simulation Configuration</h2>
            {simulationConfig && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-md font-medium text-dashboard-text mb-2">Basic Info</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dashboard-text-secondary">Name:</span>
                      <span className="text-dashboard-text">{simulationConfig.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dashboard-text-secondary">System:</span>
                      <span className="text-dashboard-text">{simulationConfig.system}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dashboard-text-secondary">Environment:</span>
                      <span className="text-dashboard-text">{simulationConfig.environment}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dashboard-text-secondary">Engine:</span>
                      <span className="text-dashboard-text">{simulationConfig.engine}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-md font-medium text-dashboard-text mb-2">Test Parameters</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dashboard-text-secondary">Threats:</span>
                      <span className="text-dashboard-text">{simulationConfig.threats.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dashboard-text-secondary">Stressors:</span>
                      <span className="text-dashboard-text">{simulationConfig.stressors.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Telemetry Status */}
        <div ref={telemetryStreamsRef} id="telemetry-streams" className="max-w-6xl mx-auto mb-10">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-dashboard-text mb-4">Telemetry Streams</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(telemetryStatus).map(([sensor, status]) => (
                <div key={sensor} className="flex items-center justify-between p-3 bg-dashboard-bg rounded-lg border border-dashboard-border">
                  <div className="flex items-center space-x-3">
                    {status ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                    )}
                    <div>
                      <div className="font-medium text-dashboard-text">
                        {sensor.replace('_', ' ').toUpperCase()}
                      </div>
                      <div className="text-sm text-dashboard-text-secondary">
                        {status ? 'Receiving data' : 'Waiting for stream'}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-dashboard-text-secondary">
                    {status ? '✓' : '...'}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-dashboard-text-secondary">
                Data streams established: {dataReceived}/5
              </div>
              <div className="w-32 bg-dashboard-bg rounded-full h-2">
                <div 
                  className="bg-accent-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(dataReceived / 5) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Events Log */}
        <div ref={eventsRef} id="events" className="max-w-6xl mx-auto mb-10">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-dashboard-text">System Events</h2>
              <button onClick={() => setShowEvents(v => !v)} className="px-3 py-2 bg-dashboard-bg border border-dashboard-border text-dashboard-text rounded hover:bg-dashboard-border transition-colors">
                {showEvents ? 'Hide' : 'Show'}
              </button>
            </div>
            {showEvents && (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {events.length === 0 ? (
                  <div className="text-center text-dashboard-text-secondary py-8">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Waiting for telemetry events...</p>
                  </div>
                ) : (
                  events.map((event) => (
                    <div key={event.id} className="flex items-center space-x-3 p-2 bg-dashboard-bg rounded">
                      {getEventIcon(event.type)}
                      <div className="flex-1">
                        <div className="text-sm text-dashboard-text">{event.message}</div>
                        <div className="text-xs text-dashboard-text-secondary">{event.timestamp}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Telemetry Data List */}
        <div ref={dataTableRef} id="data-table" className="max-w-6xl mx-auto mb-10">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-dashboard-text">Telemetry Data Stream</h2>
              <button onClick={() => setShowDataTable(v => !v)} className="px-3 py-2 bg-dashboard-bg border border-dashboard-border text-dashboard-text rounded hover:bg-dashboard-border transition-colors">
                {showDataTable ? 'Hide' : 'Show'}
              </button>
            </div>
            {showDataTable && (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-dashboard-border rounded-lg text-sm">
                  <thead className="sticky top-0 bg-dashboard-panel z-10">
                    <tr>
                      <th className="px-4 py-2 border-b border-dashboard-border font-bold text-dashboard-text bg-dashboard-panel">Sensor</th>
                      <th className="px-4 py-2 border-b border-dashboard-border font-bold text-dashboard-text bg-dashboard-panel">Type</th>
                      <th className="px-4 py-2 border-b border-dashboard-border font-bold text-dashboard-text bg-dashboard-panel">Value</th>
                      <th className="px-4 py-2 border-b border-dashboard-border font-bold text-dashboard-text bg-dashboard-panel">Unit</th>
                      <th className="px-4 py-2 border-b border-dashboard-border font-bold text-dashboard-text bg-dashboard-panel">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dashboard-border">
                    {telemetryData.map((row, idx) => (
                      <tr key={row.id} className={idx % 2 === 0 ? 'bg-dashboard-bg' : 'bg-dashboard-panel'}>
                        <td className="px-4 py-2 font-semibold text-dashboard-text">{row.sensor.replace('_', ' ').toUpperCase()}</td>
                        <td className="px-4 py-2 text-dashboard-text-secondary">{row.dataType}</td>
                        <td className="px-4 py-2 text-dashboard-text font-mono">{row.value}</td>
                        <td className="px-4 py-2 text-dashboard-text-secondary">{row.unit}</td>
                        <td className="px-4 py-2 text-dashboard-text-secondary">{row.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {telemetryData.length === 0 && (
                  <div className="text-center py-12 text-dashboard-text-secondary">No telemetry data received</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleCancel}
            className="px-6 py-2 bg-dashboard-border text-dashboard-text rounded hover:bg-dashboard-border/80"
          >
            Cancel
          </button>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-dashboard-border text-dashboard-text rounded hover:bg-dashboard-border/80"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
            
            <button
              onClick={handleLaunchSimulation}
              disabled={waitStatus !== 'ready'}
              className="px-6 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <Play className="w-4 h-4 mr-2" />
              Launch Simulation
            </button>
          </div>
        </div>
      </div>
    </div>
  )
} 