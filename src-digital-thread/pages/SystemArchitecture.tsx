import React, { useState } from 'react'
import { 
  Database, 
  Server, 
  HardDrive, 
  Cpu, 
  Network, 
  Activity, 
  Settings, 
  Monitor,
  FileText,
  Shield,
  Zap,
  Globe,
  Cloud,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Wifi,
  HardDriveIcon,
  DatabaseIcon,
  ServerIcon,
  CpuIcon,
  NetworkIcon,
  ActivityIcon,
  SettingsIcon,
  MonitorIcon,
  FileTextIcon,
  ShieldIcon,
  ZapIcon,
  GlobeIcon,
  CloudIcon,
  BarChart3Icon,
  AlertTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  WifiIcon
} from 'lucide-react'
import IsaacSimIntegration from '../components/IsaacSim/IsaacSimIntegration'
import DataManagementPanel from '../components/DataManagement/DataManagementPanel'
import CompliancePanel from '../components/Compliance/CompliancePanel'

interface SystemArchitectureProps {}

const SystemArchitecture: React.FC<SystemArchitectureProps> = () => {
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'overview' | 'detailed'>('overview')

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-500'
      case 'degraded':
        return 'text-yellow-500'
      case 'critical':
        return 'text-red-500'
      case 'offline':
        return 'text-gray-500'
      default:
        return 'text-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-4 h-4" />
      case 'degraded':
        return <AlertTriangle className="w-4 h-4" />
      case 'critical':
        return <XCircle className="w-4 h-4" />
      case 'offline':
        return <XCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  // Real system components based on actual implementation
  const systemComponents = [
    {
      id: 'frontend',
      name: 'React Frontend',
      description: 'TypeScript React application with Vite build system',
      icon: Monitor,
      status: 'healthy',
      details: {
        framework: 'React 18',
        language: 'TypeScript',
        buildTool: 'Vite',
        port: 'localhost:8080',
        features: '3D Visualization, Real-time Dashboards, Telemetry Charts'
      }
    },
    {
      id: 'backend',
      name: 'FastAPI Backend',
      description: 'Python FastAPI server with WebSocket support',
      icon: Server,
      status: 'healthy',
      details: {
        framework: 'FastAPI',
        language: 'Python 3.10',
        port: 'localhost:8080',
        features: 'REST API, WebSocket Server, Isaac Sim Integration'
      }
    },
    {
      id: 'database',
      name: 'SQLite Database',
      description: 'Local SQLite database for test data and configurations',
      icon: Database,
      status: 'healthy',
      details: {
        type: 'SQLite',
        file: 'digital_testbed.db',
        location: './digital_testbed.db',
        features: 'Test Results, Configurations, MBSE Data'
      }
    },
    {
      id: 'isaac-sim',
      name: 'Isaac Sim Integration',
      description: 'NVIDIA Isaac Sim for 3D simulation and sensor data',
      icon: Cpu,
      status: 'offline',
      details: {
        version: 'Isaac Sim 2023.1.1',
        mode: 'Headless/GUI',
        extensions: 'omni.isaac.sensor, omni.isaac.core',
        features: 'USD Stage Loading, Sensor Simulation, Telemetry Output'
      }
    },
    {
      id: 'telemetry',
      name: 'Telemetry System',
      description: 'File-based telemetry data collection and processing',
      icon: Activity,
      status: 'healthy',
      details: {
        format: 'JSONL',
        location: './telemetry/',
        sensors: 'Camera, GPS, IMU, LiDAR, Radar',
        features: 'Real-time Processing, Data Visualization, File Watching'
      }
    },
    {
      id: 'websocket',
      name: 'WebSocket Server',
      description: 'Real-time communication between frontend and backend',
      icon: Network,
      status: 'healthy',
      details: {
        protocol: 'WebSocket',
        port: '8080 (same as API)',
        features: 'Real-time Updates, Isaac Sim Control, Telemetry Streaming'
      }
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dashboard-text">System Architecture Overview</h1>
          <p className="text-dashboard-text-secondary mt-1">
            Digital Testbed - Web-based simulation and testing platform
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as any)}
            className="px-3 py-1 bg-dashboard-panel border border-dashboard-border rounded-md text-sm text-dashboard-text"
          >
            <option value="overview">Overview</option>
            <option value="detailed">Detailed</option>
          </select>
        </div>
      </div>

      {/* Component Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {systemComponents.map((component) => (
          <div
            key={component.id}
            className={`bg-dashboard-panel border border-dashboard-border rounded-lg p-6 cursor-pointer transition-all duration-200 hover:border-accent-400 ${
              selectedComponent === component.id ? 'border-accent-500 bg-accent-50/10' : ''
            }`}
            onClick={() => setSelectedComponent(selectedComponent === component.id ? null : component.id)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <component.icon className="w-6 h-6 text-accent-400" />
                <div className={`flex items-center space-x-1 ${getStatusColor(component.status)}`}>
                  {getStatusIcon(component.status)}
                  <span className="text-xs font-medium">{component.status}</span>
                </div>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-dashboard-text mb-2">{component.name}</h3>
            <p className="text-sm text-dashboard-text-secondary mb-4">{component.description}</p>

            {viewMode === 'detailed' && selectedComponent === component.id && (
              <div className="mt-4 pt-4 border-t border-dashboard-border">
                <h4 className="text-sm font-medium text-dashboard-text mb-2">Configuration</h4>
                <div className="space-y-1">
                  {Object.entries(component.details).map(([key, value]) => (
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

      {/* Data Flow Diagram */}
      {viewMode === 'overview' && (
        <div className="bg-dashboard-panel border border-dashboard-border rounded-lg p-6">
          <h2 className="text-xl font-semibold text-dashboard-text mb-4">System Architecture</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-dashboard-text">Frontend Layer</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Monitor className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">React Web Interface</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">Telemetry Visualization</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <FileText className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">Test Management</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-dashboard-text">Backend Services</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Server className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">FastAPI Server</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Database className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">SQLite Database</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Activity className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">Telemetry Processing</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-dashboard-text">Simulation Layer</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Cpu className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">Isaac Sim Runtime</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <HardDrive className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">USD File Storage</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Network className="w-4 h-4 text-accent-400" />
                  <span className="text-dashboard-text">WebSocket Control</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* System Integration Components */}
      <div className="mt-12">
        <h2 className="text-xl font-semibold text-dashboard-text mb-6">System Integration Components</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <IsaacSimIntegration />
          <DataManagementPanel />
          <CompliancePanel />
        </div>
      </div>
    </div>
  )
}

export default SystemArchitecture 