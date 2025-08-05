import React from 'react'
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Download, 
  Share, 
  Filter, 
  Search, 
  Eye, 
  MapPin, 
  Thermometer, 
  Zap, 
  Shield, 
  Radio,
  Target,
  Calendar,
  FileText,
  Layers,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react'

interface SimulationResult {
  id: string
  name: string
  platform: string
  subsystem: string
  environment: string
  duration: number
  startTime: string
  endTime: string
  status: 'completed' | 'failed' | 'aborted'
  overallScore: number
  metrics: {
    temperature: number[]
    stress: number[]
    power: number[]
    comms: number[]
    damage: number[]
    autonomy: number[]
  }
  events: SimulationEvent[]
  failurePoints: FailurePoint[]
  snapshots: Snapshot[]
}

interface SimulationEvent {
  id: string
  timestamp: number
  type: 'impact' | 'failure' | 'recovery' | 'decision' | 'threshold'
  message: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  subsystem: string
}

interface FailurePoint {
  id: string
  timestamp: number
  subsystem: string
  type: 'thermal' | 'mechanical' | 'electrical' | 'software'
  description: string
  impact: 'minor' | 'moderate' | 'major' | 'critical'
  recovery: boolean
  recoveryTime?: number
}

interface Snapshot {
  id: string
  timestamp: number
  name: string
  description: string
  url: string
}

const mockResults: SimulationResult[] = [
  {
    id: 'SIM-DT-001',
    name: 'Digital Thread Thermal Load Test',
    platform: 'Digital Thread',
    subsystem: 'Cooling System',
    environment: 'Desert',
    duration: 1800,
    startTime: '2024-01-15T14:30:00Z',
    endTime: '2024-01-15T15:00:00Z',
    status: 'completed',
    overallScore: 87,
    metrics: {
      temperature: [65, 68, 72, 75, 78, 82, 85, 88, 90, 92, 89, 86, 83, 80, 77, 74, 71, 68, 65, 62, 60, 58, 56, 54, 52, 50, 48, 46, 44, 42],
      stress: [20, 22, 25, 28, 32, 35, 38, 42, 45, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88],
      power: [95, 94, 93, 92, 91, 90, 89, 88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78, 77, 76, 75, 74, 73, 72, 71, 70, 69, 68, 67, 66],
      comms: [98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78, 77, 76, 75, 74, 73, 72, 71, 70, 69],
      damage: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      autonomy: [90, 89, 88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78, 77, 76, 75, 74, 73, 72, 71, 70, 69, 68, 67, 66, 65, 64, 63, 62, 61]
    },
    events: [
      { id: 'evt-001', timestamp: 300, type: 'threshold', message: 'Temperature exceeded 85°C threshold', severity: 'high', subsystem: 'Cooling System' },
      { id: 'evt-002', timestamp: 450, type: 'failure', message: 'Primary cooling pump efficiency dropped to 78%', severity: 'high', subsystem: 'Cooling System' },
      { id: 'evt-003', timestamp: 600, type: 'recovery', message: 'Backup cooling system activated', severity: 'medium', subsystem: 'Cooling System' },
      { id: 'evt-004', timestamp: 900, type: 'decision', message: 'Autonomy system initiated thermal management protocol', severity: 'low', subsystem: 'Autonomy' },
      { id: 'evt-005', timestamp: 1200, type: 'recovery', message: 'Temperature stabilized below 80°C', severity: 'medium', subsystem: 'Cooling System' }
    ],
    failurePoints: [
      {
        id: 'fp-001',
        timestamp: 450,
        subsystem: 'Cooling System',
        type: 'thermal',
        description: 'Primary cooling pump efficiency degradation',
        impact: 'moderate',
        recovery: true,
        recoveryTime: 150
      }
    ],
    snapshots: [
      {
        id: 'snap-001',
        timestamp: 300,
        name: 'Thermal Threshold Exceeded',
        description: 'System at peak thermal load',
        url: '/snapshots/thermal-threshold.usd'
      },
      {
        id: 'snap-002',
        timestamp: 600,
        name: 'Backup System Activation',
        description: 'Backup cooling system engaged',
        url: '/snapshots/backup-activation.usd'
      }
    ]
  }
]

export default function Analytics() {
  const [selectedResult, setSelectedResult] = React.useState<SimulationResult>(mockResults[0])
  const [selectedMetric, setSelectedMetric] = React.useState<string>('temperature')
  const [timeRange, setTimeRange] = React.useState<[number, number]>([0, 1800])
  const [showFailurePoints, setShowFailurePoints] = React.useState(true)
  const [showEvents, setShowEvents] = React.useState(true)

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getMetricColor = (metric: string) => {
    switch (metric) {
      case 'temperature': return 'text-orange-400'
      case 'stress': return 'text-red-400'
      case 'power': return 'text-yellow-400'
      case 'comms': return 'text-blue-400'
      case 'damage': return 'text-red-500'
      case 'autonomy': return 'text-green-400'
      default: return 'text-foundry-300'
    }
  }

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'temperature': return <Thermometer className="w-4 h-4" />
      case 'stress': return <Shield className="w-4 h-4" />
      case 'power': return <Zap className="w-4 h-4" />
      case 'comms': return <Radio className="w-4 h-4" />
      case 'damage': return <AlertTriangle className="w-4 h-4" />
      case 'autonomy': return <Target className="w-4 h-4" />
      default: return <BarChart3 className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-success-500'
      case 'failed': return 'text-error-500'
      case 'aborted': return 'text-warning-500'
      default: return 'text-foundry-400'
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'bg-error-500'
      case 'major': return 'bg-warning-500'
      case 'moderate': return 'bg-accent-500'
      case 'minor': return 'bg-success-500'
      default: return 'bg-foundry-600'
    }
  }

  const generateChartData = (metric: string) => {
    const data = selectedResult.metrics[metric as keyof typeof selectedResult.metrics]
    return data.map((value, index) => ({
      time: index * 60, // Convert to seconds
      value: value
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Analytics</h1>
          <p className="text-foundry-400">Comprehensive simulation result analysis</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
          <button className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
            <Share className="w-4 h-4 mr-2" />
            Share Results
          </button>
        </div>
      </div>

      {/* Simulation Overview */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <h3 className="text-lg font-medium text-foundry-100 mb-2">{selectedResult.name}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-foundry-400">Platform:</span>
                <span className="text-foundry-100">{selectedResult.platform}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foundry-400">Subsystem:</span>
                <span className="text-foundry-100">{selectedResult.subsystem}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foundry-400">Environment:</span>
                <span className="text-foundry-100">{selectedResult.environment}</span>
              </div>
            </div>
          </div>
          
          <div>
            <div className="text-2xl font-bold text-foundry-100 mb-2">
              {selectedResult.overallScore}%
            </div>
            <div className="text-sm text-foundry-400 mb-3">Overall Score</div>
            <div className={`inline-flex items-center px-2 py-1 rounded text-xs ${getStatusColor(selectedResult.status)}`}>
              {selectedResult.status === 'completed' ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertTriangle className="w-3 h-3 mr-1" />}
              {selectedResult.status}
            </div>
          </div>
          
          <div>
            <div className="text-2xl font-bold text-foundry-100 mb-2">
              {formatTime(selectedResult.duration)}
            </div>
            <div className="text-sm text-foundry-400 mb-3">Duration</div>
            <div className="text-xs text-foundry-500">
              {new Date(selectedResult.startTime).toLocaleTimeString()} - {new Date(selectedResult.endTime).toLocaleTimeString()}
            </div>
          </div>
          
          <div>
            <div className="text-2xl font-bold text-foundry-100 mb-2">
              {selectedResult.failurePoints.length}
            </div>
            <div className="text-sm text-foundry-400 mb-3">Failure Points</div>
            <div className="text-xs text-foundry-500">
              {selectedResult.failurePoints.filter(fp => fp.recovery).length} recovered
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Metrics Chart */}
        <div className="lg:col-span-2 space-y-4">
          {/* Chart Controls */}
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-foundry-100">Performance Metrics</h3>
              <div className="flex items-center space-x-2">
                <select
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                  className="bg-foundry-800 border border-foundry-700 rounded px-3 py-1 text-foundry-100 text-sm"
                >
                  <option value="temperature">Temperature</option>
                  <option value="stress">Stress</option>
                  <option value="power">Power</option>
                  <option value="comms">Communications</option>
                  <option value="damage">Damage</option>
                  <option value="autonomy">Autonomy</option>
                </select>
              </div>
            </div>
            
            {/* Chart Placeholder */}
            <div className="aspect-video bg-foundry-800 rounded flex items-center justify-center">
              <div className="text-center">
                <LineChart className="w-16 h-16 text-foundry-600 mx-auto mb-4" />
                <p className="text-foundry-400">{selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)} Over Time</p>
                <p className="text-sm text-foundry-500">Chart showing {selectedMetric} values from {formatTime(timeRange[0])} to {formatTime(timeRange[1])}</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-foundry-100">Event Timeline</h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowEvents(!showEvents)}
                  className={`px-2 py-1 rounded text-xs ${
                    showEvents ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-300'
                  }`}
                >
                  Events
                </button>
                <button
                  onClick={() => setShowFailurePoints(!showFailurePoints)}
                  className={`px-2 py-1 rounded text-xs ${
                    showFailurePoints ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-300'
                  }`}
                >
                  Failures
                </button>
              </div>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {showEvents && selectedResult.events.map((event) => (
                <div key={event.id} className="flex items-start space-x-3 p-3 bg-foundry-800 rounded">
                  <div className="flex-shrink-0">
                    <div className="w-3 h-3 rounded-full bg-accent-500"></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foundry-100">{formatTime(event.timestamp)}</span>
                      <span className={`text-xs px-2 py-1 rounded ${getImpactColor(event.severity)}`}>
                        {event.severity}
                      </span>
                    </div>
                    <p className="text-sm text-foundry-300">{event.message}</p>
                    <p className="text-xs text-foundry-500 capitalize">{event.type} • {event.subsystem}</p>
                  </div>
                </div>
              ))}
              
              {showFailurePoints && selectedResult.failurePoints.map((failure) => (
                <div key={failure.id} className="flex items-start space-x-3 p-3 bg-foundry-800 rounded">
                  <div className="flex-shrink-0">
                    <div className={`w-3 h-3 rounded-full ${getImpactColor(failure.impact)}`}></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foundry-100">{formatTime(failure.timestamp)}</span>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs px-2 py-1 rounded ${getImpactColor(failure.impact)}`}>
                          {failure.impact}
                        </span>
                        {failure.recovery && (
                          <span className="text-xs text-success-400 flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Recovered
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-foundry-300">{failure.description}</p>
                    <p className="text-xs text-foundry-500 capitalize">{failure.type} • {failure.subsystem}</p>
                    {failure.recoveryTime && (
                      <p className="text-xs text-success-400">Recovery time: {formatTime(failure.recoveryTime)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Key Metrics */}
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
            <h3 className="text-lg font-medium text-foundry-100 mb-3">Key Metrics</h3>
            <div className="space-y-3">
              {Object.entries(selectedResult.metrics).map(([metric, values]) => {
                const maxValue = Math.max(...values)
                const minValue = Math.min(...values)
                const avgValue = values.reduce((a, b) => a + b, 0) / values.length
                
                return (
                  <div key={metric} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getMetricIcon(metric)}
                        <span className="text-sm font-medium text-foundry-100 capitalize">{metric}</span>
                      </div>
                      <span className={`text-sm font-medium ${getMetricColor(metric)}`}>
                        {Math.round(avgValue)}%
                      </span>
                    </div>
                    <div className="text-xs text-foundry-400">
                      Max: {Math.round(maxValue)}% | Min: {Math.round(minValue)}%
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* USD Snapshots */}
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
            <h3 className="text-lg font-medium text-foundry-100 mb-3">USD Snapshots</h3>
            <div className="space-y-3">
              {selectedResult.snapshots.map((snapshot) => (
                <div key={snapshot.id} className="p-3 bg-foundry-800 rounded cursor-pointer hover:bg-foundry-700">
                  <div className="aspect-video bg-foundry-700 rounded mb-2 flex items-center justify-center">
                    <Layers className="w-4 h-4 text-foundry-400" />
                  </div>
                  <div className="text-sm font-medium text-foundry-100">{snapshot.name}</div>
                  <div className="text-xs text-foundry-400 mb-1">{formatTime(snapshot.timestamp)}</div>
                  <div className="text-xs text-foundry-500">{snapshot.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Analysis Actions */}
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
            <h3 className="text-lg font-medium text-foundry-100 mb-3">Analysis Actions</h3>
            <div className="space-y-2">
              <button className="w-full p-2 bg-accent-600 text-white rounded hover:bg-accent-700 text-sm">
                <Play className="w-4 h-4 mr-2" />
                Replay Simulation
              </button>
              <button className="w-full p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm">
                <FileText className="w-4 h-4 mr-2" />
                Generate Report
              </button>
              <button className="w-full p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm">
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </button>
              <button className="w-full p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm">
                <Share className="w-4 h-4 mr-2" />
                Share Analysis
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 