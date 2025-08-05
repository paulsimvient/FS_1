// System Architecture Types for Digital Thread
import { TestResult } from './mbse'

// 1. Data Storage & Backend Infrastructure
export interface DatabaseConfig {
  type: 'postgresql' | 'mongodb' | 'influxdb' | 'redis'
  host: string
  port: number
  database: string
  username?: string
  password?: string
  connectionString?: string
}

export interface SimulationConfig {
  id: string
  name: string
  description: string
  sensorConfigs: SensorConfig[]
  missionTimeline: MissionTimeline[]
  usdFileMetadata: USDMetadata
  testParameters: Record<string, any>
  createdAt: string
  updatedAt: string
  status: 'draft' | 'ready' | 'running' | 'completed' | 'failed'
}

export interface SensorConfig {
  id: string
  type: 'lidar' | 'camera' | 'radar' | 'gps' | 'imu' | 'thermal'
  name: string
  position: { x: number; y: number; z: number }
  orientation: { roll: number; pitch: number; yaw: number }
  parameters: Record<string, any>
  enabled: boolean
}

export interface MissionTimeline {
  id: string
  name: string
  startTime: number
  duration: number
  events: MissionEvent[]
}

export interface MissionEvent {
  id: string
  type: 'spawn' | 'move' | 'interact' | 'sensor_trigger' | 'environment_change'
  timestamp: number
  parameters: Record<string, any>
  targetId?: string
}

export interface USDMetadata {
  filePath: string
  fileName: string
  fileSize: number
  lastModified: string
  stageName: string
  primCount: number
  assetReferences: string[]
  dependencies: string[]
}

export interface SimulationOutput {
  id: string
  simulationId: string
  timestamp: string
  duration: number
  status: 'running' | 'completed' | 'failed' | 'cancelled'
  sensorStreams: SensorStream[]
  groundTruth: GroundTruthData[]
  errors: SimulationError[]
  results: TestResult[]
  artifacts: SimulationArtifact[]
}

export interface SensorStream {
  sensorId: string
  sensorType: string
  data: Record<string, any>
  timestamp: string
  frameId: number
}

export interface GroundTruthData {
  timestamp: string
  vehiclePosition: { x: number; y: number; z: number }
  vehicleOrientation: { roll: number; pitch: number; yaw: number }
  environmentState: Record<string, any>
  objectPositions: Record<string, { x: number; y: number; z: number }>
}

export interface SimulationError {
  id: string
  timestamp: string
  type: 'sensor' | 'physics' | 'network' | 'system' | 'user'
  severity: 'info' | 'warning' | 'error' | 'critical'
  message: string
  details: Record<string, any>
}

export interface SimulationArtifact {
  id: string
  type: 'image' | 'pointcloud' | 'log' | 'video' | 'data'
  name: string
  path: string
  size: number
  format: string
  metadata: Record<string, any>
  createdAt: string
}

// 2. Real-time Sensor/Telemetry Storage
export interface TelemetryConfig {
  broker: 'kafka' | 'redis' | 'rabbitmq' | 'zmq'
  host: string
  port: number
  topics: string[]
  retention: number // seconds
  batchSize: number
}

export interface TelemetryData {
  id: string
  sensorId: string
  timestamp: string
  data: Record<string, any>
  metadata: {
    frameId: number
    sequenceNumber: number
    quality: number
  }
}

// 3. File System / Object Storage
export interface ObjectStorageConfig {
  type: 'minio' | 's3' | 'local'
  endpoint: string
  bucket: string
  accessKey?: string
  secretKey?: string
  region?: string
}

export interface StoredArtifact {
  id: string
  name: string
  type: 'sensor_capture' | 'usd_stage' | 'log' | 'test_artifact' | 'debug_file'
  path: string
  size: number
  format: string
  metadata: Record<string, any>
  uploadedAt: string
  tags: string[]
}

// 4. Isaac Sim Integration
export interface IsaacSimConfig {
  mode: 'headless' | 'gui' | 'nucleus'
  host: string
  port: number
  extensions: string[]
  pythonPath: string
  workspacePath: string
}

export interface IsaacSimInstance {
  id: string
  config: IsaacSimConfig
  status: 'stopped' | 'starting' | 'running' | 'stopping' | 'error'
  processId?: number
  startTime?: string
  lastHeartbeat?: string
  logs: IsaacSimLog[]
}

export interface IsaacSimLog {
  timestamp: string
  level: 'debug' | 'info' | 'warning' | 'error'
  message: string
  source: string
}

export interface IsaacSimExtension {
  name: string
  version: string
  enabled: boolean
  config: Record<string, any>
}

// 5. Real-time Interface
export interface RealTimeConfig {
  protocol: 'websocket' | 'grpc' | 'zmq' | 'mqtt'
  host: string
  port: number
  topics: string[]
  heartbeatInterval: number
}

export interface RealTimeMessage {
  id: string
  topic: string
  timestamp: string
  type: 'command' | 'status' | 'data' | 'event'
  payload: Record<string, any>
  source: string
}

export interface TestCommand {
  id: string
  type: 'start' | 'pause' | 'resume' | 'stop' | 'inject_fault' | 'modify_parameter'
  parameters: Record<string, any>
  timestamp: string
  priority: 'low' | 'normal' | 'high' | 'critical'
}

// 6. Frontend / 3D Interface
export interface RenderingConfig {
  engine: 'cesium' | 'threejs' | 'babylon' | 'omniverse'
  streaming: boolean
  quality: 'low' | 'medium' | 'high' | 'ultra'
  fps: number
  resolution: { width: number; height: number }
}

export interface DashboardConfig {
  layout: DashboardLayout
  widgets: DashboardWidget[]
  refreshInterval: number
  realTimeEnabled: boolean
}

export interface DashboardLayout {
  type: 'grid' | 'flexible' | 'custom'
  columns: number
  rows: number
  areas: DashboardArea[]
}

export interface DashboardArea {
  id: string
  x: number
  y: number
  width: number
  height: number
  widgetId?: string
}

export interface DashboardWidget {
  id: string
  type: 'chart' | 'gauge' | 'table' | '3d_view' | 'log_viewer' | 'status'
  title: string
  config: Record<string, any>
  dataSource: string
  refreshInterval: number
}

// 7. Compliance and Reporting
export interface ComplianceConfig {
  standard: 'DO-178C' | 'DO-330' | 'ISO-26262' | 'custom'
  outputFormat: 'xml' | 'json' | 'csv' | 'pdf'
  templatePath: string
  validationRules: ValidationRule[]
}

export interface ValidationRule {
  id: string
  name: string
  description: string
  type: 'requirement' | 'test' | 'coverage' | 'performance'
  condition: string
  severity: 'info' | 'warning' | 'error'
}

export interface ComplianceReport {
  id: string
  name: string
  standard: string
  generatedAt: string
  status: 'draft' | 'review' | 'approved' | 'rejected'
  sections: ComplianceSection[]
  summary: ComplianceSummary
}

export interface ComplianceSection {
  id: string
  title: string
  type: 'requirements' | 'tests' | 'coverage' | 'performance' | 'safety'
  content: Record<string, any>
  status: 'pass' | 'fail' | 'warning' | 'not_applicable'
}

export interface ComplianceSummary {
  totalRequirements: number
  coveredRequirements: number
  totalTests: number
  passedTests: number
  coveragePercentage: number
  criticalIssues: number
  warnings: number
}

// 8. System Health and Monitoring
export interface SystemHealth {
  timestamp: string
  status: 'healthy' | 'degraded' | 'critical'
  components: ComponentHealth[]
  metrics: SystemMetrics
}

export interface ComponentHealth {
  name: string
  status: 'healthy' | 'degraded' | 'critical' | 'offline'
  lastCheck: string
  responseTime: number
  errorCount: number
  details: Record<string, any>
}

export interface SystemMetrics {
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  networkLatency: number
  activeConnections: number
  queueDepth: number
}

// 9. Test System Components
export interface TestAuthoringConfig {
  schemaVersion: string
  validators: string[]
  templates: TestTemplate[]
  workflows: TestWorkflow[]
}

export interface TestTemplate {
  id: string
  name: string
  description: string
  category: string
  parameters: TestParameter[]
  defaultValues: Record<string, any>
}

export interface TestParameter {
  name: string
  type: 'string' | 'number' | 'boolean' | 'array' | 'object'
  required: boolean
  defaultValue?: any
  validation?: string
  description: string
}

export interface TestWorkflow {
  id: string
  name: string
  description: string
  steps: TestWorkflowStep[]
  conditions: TestWorkflowCondition[]
}

export interface TestWorkflowStep {
  id: string
  name: string
  type: 'setup' | 'execution' | 'validation' | 'cleanup'
  action: string
  parameters: Record<string, any>
  timeout: number
  retryCount: number
}

export interface TestWorkflowCondition {
  id: string
  type: 'precondition' | 'postcondition' | 'failure'
  expression: string
  action: string
}

// 10. Integration Interfaces
export interface IntegrationConfig {
  rosBridge: ROSBridgeConfig
  nucleus: NucleusConfig
  externalApis: ExternalAPIConfig[]
}

export interface ROSBridgeConfig {
  enabled: boolean
  host: string
  port: number
  topics: string[]
  services: string[]
  parameters: Record<string, any>
}

export interface NucleusConfig {
  enabled: boolean
  host: string
  port: number
  workspace: string
  authentication: {
    type: 'none' | 'basic' | 'token'
    credentials?: Record<string, any>
  }
}

export interface ExternalAPIConfig {
  name: string
  baseUrl: string
  authentication: {
    type: 'none' | 'api_key' | 'oauth' | 'basic'
    credentials?: Record<string, any>
  }
  endpoints: APIEndpoint[]
}

export interface APIEndpoint {
  name: string
  path: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  parameters: Record<string, any>
  headers: Record<string, string>
} 