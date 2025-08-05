import React, { useState, useEffect } from 'react'
import {
  Database,
  HardDrive,
  Activity,
  FileText,
  Download,
  Upload,
  Trash2,
  Eye,
  Search,
  Filter,
  RefreshCw,
  Play,
  Pause,
  Square,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Layers,
  Globe,
  Cpu,
  Network
} from 'lucide-react'
import {
  SensorConfig,
  TelemetryData,
  StoredArtifact,
  USDMetadata,
  SimulationOutput,
  ObjectStorageConfig,
  TelemetryConfig
} from '../../types/system-architecture'

interface DataManagementPanelProps {
  className?: string
}

const DataManagementPanel: React.FC<DataManagementPanelProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'sensors' | 'artifacts' | 'telemetry' | 'usd'>('sensors')
  const [isStreaming, setIsStreaming] = useState(false)
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')

  // Mock data
  const mockSensors: SensorConfig[] = [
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
    },
    {
      id: 'radar-01',
      type: 'radar',
      name: 'Side Radar',
      position: { x: 1.5, y: 0, z: 1.0 },
      orientation: { roll: 0, pitch: 0, yaw: 90 },
      parameters: { range: 50, frequency: 24, power: 10 },
      enabled: true
    },
    {
      id: 'gps-01',
      type: 'gps',
      name: 'GPS Receiver',
      position: { x: 0, y: 0, z: 3.0 },
      orientation: { roll: 0, pitch: 0, yaw: 0 },
      parameters: { accuracy: 1.0, updateRate: 10 },
      enabled: true
    }
  ]

  const mockArtifacts: StoredArtifact[] = [
    {
      id: 'art-001',
      name: 'lidar_capture_001.pcd',
      type: 'sensor_capture',
      path: '/storage/sensor_data/lidar_capture_001.pcd',
      size: 2048576,
      format: 'PCD',
      metadata: { sensorId: 'lidar-01', timestamp: '2024-01-15T10:30:00Z' },
      uploadedAt: '2024-01-15T10:30:05Z',
      tags: ['lidar', 'pointcloud', 'front']
    },
    {
      id: 'art-002',
      name: 'camera_frame_001.jpg',
      type: 'sensor_capture',
      path: '/storage/sensor_data/camera_frame_001.jpg',
      size: 512000,
      format: 'JPEG',
      metadata: { sensorId: 'camera-01', timestamp: '2024-01-15T10:30:00Z' },
      uploadedAt: '2024-01-15T10:30:05Z',
      tags: ['camera', 'image', 'front']
    },
    {
      id: 'art-003',
      name: 'test_scenario_001.usd',
      type: 'usd_stage',
      path: '/storage/usd_stages/test_scenario_001.usd',
      size: 10485760,
      format: 'USD',
      metadata: { stageName: 'TestScenario001', primCount: 1250 },
      uploadedAt: '2024-01-15T09:00:00Z',
      tags: ['usd', 'scenario', 'test']
    }
  ]

  const mockTelemetryData: TelemetryData[] = [
    {
      id: 'tel-001',
      sensorId: 'lidar-01',
      timestamp: new Date().toISOString(),
      data: { points: 100000, range: 85.5, intensity: 0.8 },
      metadata: { frameId: 1234, sequenceNumber: 5678, quality: 95 }
    },
    {
      id: 'tel-002',
      sensorId: 'camera-01',
      timestamp: new Date().toISOString(),
      data: { brightness: 0.7, contrast: 0.5, objects: 3 },
      metadata: { frameId: 1234, sequenceNumber: 5678, quality: 90 }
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
    }
  ]

  const formatFileSize = (bytes: number): string => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getSensorIcon = (type: string) => {
    switch (type) {
      case 'lidar':
        return <Layers className="w-4 h-4" />
      case 'camera':
        return <Eye className="w-4 h-4" />
      case 'radar':
        return <Network className="w-4 h-4" />
      case 'gps':
        return <Globe className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const getStatusColor = (enabled: boolean) => {
    return enabled ? 'text-green-500' : 'text-red-500'
  }

  const getStatusIcon = (enabled: boolean) => {
    return enabled ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />
  }

  return (
    <div className={`bg-dashboard-panel border border-dashboard-border rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-dashboard-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-dashboard-text">Data Management</h2>
            <p className="text-sm text-dashboard-text-secondary">Manage sensors, artifacts, and telemetry data</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsStreaming(!isStreaming)}
              className={`flex items-center space-x-1 px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                isStreaming
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-green-500 text-white hover:bg-green-600'
              }`}
            >
              {isStreaming ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isStreaming ? 'Stop' : 'Start'} Streaming</span>
            </button>
            <button className="flex items-center space-x-1 px-3 py-1 bg-dashboard-border text-dashboard-text rounded-md text-sm font-medium hover:bg-dashboard-border/80">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dashboard-border">
        {[
          { id: 'sensors', name: 'Sensors', icon: Activity, count: mockSensors.length },
          { id: 'artifacts', name: 'Artifacts', icon: HardDrive, count: mockArtifacts.length },
          { id: 'telemetry', name: 'Telemetry', icon: BarChart3, count: mockTelemetryData.length },
          { id: 'usd', name: 'USD Files', icon: FileText, count: mockUSDFiles.length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-accent-400 border-b-2 border-accent-400'
                : 'text-dashboard-text-secondary hover:text-dashboard-text'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.name}</span>
            <span className="bg-dashboard-border text-dashboard-text-secondary px-2 py-0.5 rounded-full text-xs">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="p-4 border-b border-dashboard-border">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-dashboard-text-secondary" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-dashboard-bg border border-dashboard-border rounded-md text-dashboard-text placeholder-dashboard-text-secondary focus:outline-none focus:border-accent-400"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 bg-dashboard-bg border border-dashboard-border rounded-md text-dashboard-text"
          >
            <option value="all">All Types</option>
            <option value="lidar">LiDAR</option>
            <option value="camera">Camera</option>
            <option value="radar">Radar</option>
            <option value="gps">GPS</option>
          </select>
          <button className="flex items-center space-x-1 px-3 py-2 bg-dashboard-border text-dashboard-text rounded-md hover:bg-dashboard-border/80">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'sensors' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockSensors
                .filter(sensor => 
                  sensor.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
                  (filterType === 'all' || sensor.type === filterType)
                )
                .map((sensor) => (
                  <div
                    key={sensor.id}
                    className={`p-4 border border-dashboard-border rounded-lg cursor-pointer transition-all duration-200 hover:border-accent-400 ${
                      selectedSensor === sensor.id ? 'border-accent-500 bg-accent-50/10' : ''
                    }`}
                    onClick={() => setSelectedSensor(selectedSensor === sensor.id ? null : sensor.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {getSensorIcon(sensor.type)}
                        <span className="text-sm font-medium text-dashboard-text">{sensor.name}</span>
                      </div>
                      <div className={`flex items-center space-x-1 ${getStatusColor(sensor.enabled)}`}>
                        {getStatusIcon(sensor.enabled)}
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-xs text-dashboard-text-secondary">
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <span className="text-dashboard-text font-medium">{sensor.type.toUpperCase()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Position:</span>
                        <span className="text-dashboard-text font-mono">
                          ({sensor.position.x}, {sensor.position.y}, {sensor.position.z})
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status:</span>
                        <span className={getStatusColor(sensor.enabled)}>
                          {sensor.enabled ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>

                    {selectedSensor === sensor.id && (
                      <div className="mt-3 pt-3 border-t border-dashboard-border">
                        <h4 className="text-sm font-medium text-dashboard-text mb-2">Parameters</h4>
                        <div className="space-y-1">
                          {Object.entries(sensor.parameters).map(([key, value]) => (
                            <div key={key} className="flex justify-between text-xs">
                              <span className="text-dashboard-text-secondary">{key}:</span>
                              <span className="text-dashboard-text font-mono">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === 'artifacts' && (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dashboard-border">
                    <th className="text-left py-2 text-dashboard-text-secondary">Name</th>
                    <th className="text-left py-2 text-dashboard-text-secondary">Type</th>
                    <th className="text-left py-2 text-dashboard-text-secondary">Size</th>
                    <th className="text-left py-2 text-dashboard-text-secondary">Uploaded</th>
                    <th className="text-left py-2 text-dashboard-text-secondary">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockArtifacts
                    .filter(artifact => 
                      artifact.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
                      (filterType === 'all' || artifact.type.includes(filterType))
                    )
                    .map((artifact) => (
                      <tr key={artifact.id} className="border-b border-dashboard-border/50 hover:bg-dashboard-bg">
                        <td className="py-2">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4 text-accent-400" />
                            <span className="text-dashboard-text font-medium">{artifact.name}</span>
                          </div>
                        </td>
                        <td className="py-2">
                          <span className="px-2 py-1 bg-dashboard-border text-dashboard-text-secondary rounded text-xs">
                            {artifact.type}
                          </span>
                        </td>
                        <td className="py-2 text-dashboard-text-secondary">{formatFileSize(artifact.size)}</td>
                        <td className="py-2 text-dashboard-text-secondary">
                          {new Date(artifact.uploadedAt).toLocaleDateString()}
                        </td>
                        <td className="py-2">
                          <div className="flex items-center space-x-1">
                            <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                              <Download className="w-4 h-4" />
                            </button>
                            <button className="p-1 text-dashboard-text-secondary hover:text-red-400">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'telemetry' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockTelemetryData.map((data) => (
                <div key={data.id} className="p-4 border border-dashboard-border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-accent-400" />
                      <span className="text-sm font-medium text-dashboard-text">Sensor {data.sensorId}</span>
                    </div>
                    <span className="text-xs text-dashboard-text-secondary">
                      {new Date(data.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-dashboard-text-secondary">Frame ID:</span>
                      <span className="text-dashboard-text font-mono">{data.metadata.frameId}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-dashboard-text-secondary">Quality:</span>
                      <span className="text-dashboard-text">{data.metadata.quality}%</span>
                    </div>
                    <div className="pt-2 border-t border-dashboard-border">
                      <h4 className="text-xs font-medium text-dashboard-text mb-1">Data</h4>
                      <div className="space-y-1">
                        {Object.entries(data.data).map(([key, value]) => (
                          <div key={key} className="flex justify-between text-xs">
                            <span className="text-dashboard-text-secondary">{key}:</span>
                            <span className="text-dashboard-text font-mono">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'usd' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {mockUSDFiles.map((usd) => (
                <div key={usd.fileName} className="p-4 border border-dashboard-border rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-accent-400" />
                      <div>
                        <h3 className="text-sm font-medium text-dashboard-text">{usd.fileName}</h3>
                        <p className="text-xs text-dashboard-text-secondary">{usd.stageName}</p>
                      </div>
                    </div>
                    <span className="text-xs text-dashboard-text-secondary">
                      {formatFileSize(usd.fileSize)}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-xs text-dashboard-text-secondary">
                    <div className="flex justify-between">
                      <span>Prim Count:</span>
                      <span className="text-dashboard-text">{usd.primCount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Modified:</span>
                      <span className="text-dashboard-text">
                        {new Date(usd.lastModified).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Assets:</span>
                      <span className="text-dashboard-text">{usd.assetReferences.length}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-dashboard-border">
                    <div className="flex items-center space-x-2">
                      <button className="flex items-center space-x-1 px-2 py-1 bg-accent-500 text-white rounded text-xs hover:bg-accent-600">
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                      <button className="flex items-center space-x-1 px-2 py-1 bg-dashboard-border text-dashboard-text rounded text-xs hover:bg-dashboard-border/80">
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </button>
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

export default DataManagementPanel 