import { useState, useEffect } from 'react'
import { 
  Play, 
  Plus, 
  Filter, 
  Grid, 
  List, 
  Eye, 
  Settings, 
  Download,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  BarChart3,
  Layers,
  FileText,
  Zap,
  Thermometer,
  Gauge,
  Activity,
  RefreshCw,
  Calendar,
  Target,
  Cpu,
  Wifi,
  Shield
} from 'lucide-react'
import SysMLDiagramViewer from '../components/SysMLDiagramViewer'
import { 
  MBSE_TestCase, 
  MBSE_TestRun, 
  SysMLDiagram, 
  SysMLElement,
  MBSE_Tool,
  Simulation_Tool,
  Test_Type,
  TestCaseFilter,
  TestCaseManagementState
} from '../types/mbse'

// Mock data for demonstration
const mockSysMLElements: SysMLElement[] = [
  // XM30 Sensor Subsystems - DEMO ONLY
  {
    id: 'eo-ir-subsystem',
    name: 'EO_IR_Subsystem (DEMO)',
    type: 'block',
    diagramType: 'bdd',
    tool: 'cameo',
    url: '/sysml/xm30/eo-ir-subsystem',
    children: ['distributed-aperture', 'flir-sensor', 'panoramic-sight'],
    properties: { coverage: '360°', resolution: '4K', frameRate: '60fps', demo: true }
  },
  {
    id: 'flir-subsystem',
    name: 'FLIR_Subsystem (DEMO)',
    type: 'block',
    diagramType: 'bdd',
    tool: 'cameo',
    url: '/sysml/xm30/flir-subsystem',
    parentId: 'eo-ir-subsystem',
    children: ['thermal-imager', 'laser-rangefinder'],
    properties: { detectionRange: '5000m', thermalSensitivity: '0.05°C', demo: true }
  },
  {
    id: 'fire-control-subsystem',
    name: 'FireControl_Subsystem (DEMO)',
    type: 'block',
    diagramType: 'bdd',
    tool: 'capella',
    url: '/sysml/xm30/fire-control-subsystem',
    children: ['ballistic-computer', 'wind-sensors', 'stabilization-system'],
    properties: { rangeAccuracy: '±5m', calcTime: '<100ms', demo: true }
  },
  {
    id: 'aps-subsystem',
    name: 'APS_Subsystem (DEMO)',
    type: 'block',
    diagramType: 'bdd',
    tool: 'rhapsody',
    url: '/sysml/xm30/aps-subsystem',
    children: ['radar-array', 'ir-warning', 'acoustic-detector'],
    properties: { detectionRange: '300m', responseTime: '<50ms', demo: true }
  },
  {
    id: 'mum-t-subsystem',
    name: 'MUMT_Subsystem (DEMO)',
    type: 'block',
    diagramType: 'bdd',
    tool: 'enterprise-architect',
    url: '/sysml/xm30/mum-t-subsystem',
    children: ['uas-uplink', 'video-processor', 'command-interface'],
    properties: { bandwidth: '100Mbps', latency: '<50ms', demo: true }
  },

  // Bradley Sensor Subsystems - ACTIVE
  {
    id: 'bradley-ibas-subsystem',
    name: 'IBAS_Subsystem',
    type: 'block',
    diagramType: 'bdd',
    tool: 'cameo',
    url: '/sysml/bradley/ibas-subsystem',
    children: ['gunner-sight', 'thermal-imager', 'laser-rangefinder'],
    properties: { detectionRange: '4000m', stabilization: '±0.1mrad' }
  },
  {
    id: 'bradley-civ-subsystem',
    name: 'CIV_Subsystem',
    type: 'block',
    diagramType: 'bdd',
    tool: 'capella',
    url: '/sysml/bradley/civ-subsystem',
    children: ['commander-sight', 'day-camera', 'thermal-imager'],
    properties: { fieldOfView: '40°x30°', laserRange: '6000m' }
  },
  {
    id: 'bradley-m242-subsystem',
    name: 'M242_Subsystem',
    type: 'block',
    diagramType: 'bdd',
    tool: 'rhapsody',
    url: '/sysml/bradley/m242-subsystem',
    children: ['chain-gun', 'stabilization-sensors', 'fire-control'],
    properties: { stabilizationAccuracy: '±0.2mrad', slewRate: '60°/sec' }
  },
  {
    id: 'bradley-fbcb2-subsystem',
    name: 'FBCB2_Subsystem (DEMO)',
    type: 'block',
    diagramType: 'bdd',
    tool: 'enterprise-architect',
    url: '/sysml/bradley/fbcb2-subsystem',
    children: ['battle-command', 'gps-receiver', 'radio-interface'],
    properties: { dataRate: '9600bps', positionAccuracy: '±10m', demo: true }
  },
  {
    id: 'bradley-dve-subsystem',
    name: 'DVE_Subsystem (DEMO)',
    type: 'block',
    diagramType: 'bdd',
    tool: 'cameo',
    url: '/sysml/bradley/dve-subsystem',
    children: ['thermal-display', 'driver-interface', 'image-processor'],
    properties: { fieldOfView: '60°x40°', detectionRange: '200m', demo: true }
  }
]

const mockSysMLDiagrams: SysMLDiagram[] = [
  {
    id: 'xm30-sensors-bdd',
    name: 'XM30 Sensor System Block Definition Diagram',
    type: 'bdd',
    tool: 'cameo',
    url: '/diagrams/xm30-sensors-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('xm30') || e.id.includes('eo-ir') || e.id.includes('flir')),
    description: 'Shows the decomposition of XM30 sensor systems into subsystems',
    lastModified: '2024-01-15T10:30:00Z'
  },
  {
    id: 'xm30-fire-control-bdd',
    name: 'XM30 Fire Control System Block Definition Diagram',
    type: 'bdd',
    tool: 'capella',
    url: '/diagrams/xm30-fire-control-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('fire-control') || e.id.includes('flir')),
    description: 'Shows the fire control system architecture and sensor integration',
    lastModified: '2024-01-14T14:20:00Z'
  },
  {
    id: 'xm30-protection-bdd',
    name: 'XM30 Protection System Block Definition Diagram',
    type: 'bdd',
    tool: 'rhapsody',
    url: '/diagrams/xm30-protection-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('aps')),
    description: 'Shows the Active Protection System sensor architecture',
    lastModified: '2024-01-13T09:15:00Z'
  },
  {
    id: 'xm30-communications-bdd',
    name: 'XM30 Communications System Block Definition Diagram',
    type: 'bdd',
    tool: 'enterprise-architect',
    url: '/diagrams/xm30-communications-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('mum-t')),
    description: 'Shows the MUM-T communications and UAS integration',
    lastModified: '2024-01-12T16:45:00Z'
  },
  {
    id: 'bradley-fire-control-bdd',
    name: 'Bradley Fire Control System Block Definition Diagram',
    type: 'bdd',
    tool: 'cameo',
    url: '/diagrams/bradley-fire-control-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('bradley') && (e.id.includes('ibas') || e.id.includes('civ'))),
    description: 'Shows the Bradley fire control and sighting systems',
    lastModified: '2024-01-15T11:00:00Z'
  },
  {
    id: 'bradley-weapons-bdd',
    name: 'Bradley Weapons System Block Definition Diagram',
    type: 'bdd',
    tool: 'rhapsody',
    url: '/diagrams/bradley-weapons-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('m242')),
    description: 'Shows the M242 chain gun and stabilization system',
    lastModified: '2024-01-14T13:45:00Z'
  },
  {
    id: 'bradley-communications-bdd',
    name: 'Bradley Communications System Block Definition Diagram',
    type: 'bdd',
    tool: 'enterprise-architect',
    url: '/diagrams/bradley-communications-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('fbcb2')),
    description: 'Shows the FBCB2 battle command and communications system',
    lastModified: '2024-01-13T09:30:00Z'
  },
  {
    id: 'bradley-sensors-bdd',
    name: 'Bradley Sensor System Block Definition Diagram',
    type: 'bdd',
    tool: 'cameo',
    url: '/diagrams/bradley-sensors-bdd.png',
    elements: mockSysMLElements.filter(e => e.id.includes('dve')),
    description: 'Shows the Bradley driver vision and sensor systems',
    lastModified: '2024-01-12T15:20:00Z'
  }
]

const mockTestCases: MBSE_TestCase[] = [
  // XM30 Sensor Test Cases - DEMO ONLY
  {
    id: 'TEST-XM30-001',
    name: 'XM30 360° EO/IR Camera Suite Test (DEMO)',
    description: 'Test distributed aperture system for 360° situational awareness',
    type: 'system',
    status: 'passed',
    requirements: ['REQ-XM30-EOIR-001'],
    components: ['xm30-eo-ir-suite'],
    artifacts: ['eo-ir-test-report.pdf'],
    sysmlElementId: 'eo-ir-subsystem',
    mbseTool: 'cameo',
    simulationTool: 'omniverse',
    testType: 'performance',
    parameters: { 
      resolution: '4K', 
      frameRate: '60fps', 
      coverage: '360°', 
      thermalRange: '-40°C to +85°C' 
    },
    usdFileUrl: '/models/xm30/sensors/eo-ir-suite.usd',
    runHistory: [
      {
        id: 'run-xm30-001-1',
        testCaseId: 'TEST-XM30-001',
        status: 'passed',
        timestamp: '2024-01-15T09:00:00Z',
        duration: 3600,
        details: 'All 8 camera modules functioning correctly, 360° coverage achieved',
        artifacts: ['eo-ir-analysis.pdf'],
        mbseTool: 'cameo',
        simulationTool: 'omniverse',
        parameters: { resolution: '4K', frameRate: '60fps', coverage: '360°', thermalRange: '-40°C to +85°C' },
        sysmlElementId: 'eo-ir-subsystem',
        modelVersion: 'v2.1',
        modelChanged: false,
        metrics: { coverage: 360, resolution: '4K', frameRate: 60, thermalRange: '85°C' }
      }
    ],
    traceability: {
      requirementId: 'REQ-XM30-EOIR-001',
      componentId: 'xm30-eo-ir-suite',
      sysmlElementId: 'eo-ir-subsystem',
      diagramId: 'xm30-sensors-bdd'
    }
  },
  {
    id: 'TEST-XM30-002',
    name: 'XM30 FLIR Targeting System Test (DEMO)',
    description: 'Test Forward-Looking Infrared sensors for day/night targeting',
    type: 'integration',
    status: 'running',
    requirements: ['REQ-XM30-FLIR-001'],
    components: ['xm30-flir-system'],
    artifacts: ['flir-test-setup.pdf'],
    sysmlElementId: 'flir-subsystem',
    mbseTool: 'cameo',
    simulationTool: 'ansys',
    testType: 'thermal-load',
    parameters: { 
      detectionRange: '5000m', 
      thermalSensitivity: '0.05°C', 
      fieldOfView: '30°x20°',
      ambientTemp: '45°C'
    },
    usdFileUrl: '/models/xm30/sensors/flir-system.usd',
    runHistory: [],
    traceability: {
      requirementId: 'REQ-XM30-FLIR-001',
      componentId: 'xm30-flir-system',
      sysmlElementId: 'flir-subsystem',
      diagramId: 'xm30-fire-control-bdd'
    }
  },
  {
    id: 'TEST-XM30-003',
    name: 'XM30 Fire Control System Integration Test (DEMO)',
    description: 'Test integrated fire control with laser rangefinder and ballistic computer',
    type: 'system',
    status: 'failed',
    requirements: ['REQ-XM30-FCS-001'],
    components: ['xm30-fire-control'],
    artifacts: ['fcs-test-report.pdf'],
    sysmlElementId: 'fire-control-subsystem',
    mbseTool: 'capella',
    simulationTool: 'matlab',
    testType: 'performance',
    parameters: { 
      rangeAccuracy: '±5m', 
      ballisticCalcTime: '<100ms',
      windSensorAccuracy: '±2m/s',
      cantTiltAccuracy: '±0.1°'
    },
    usdFileUrl: '/models/xm30/sensors/fire-control.usd',
    runHistory: [
      {
        id: 'run-xm30-003-1',
        testCaseId: 'TEST-XM30-003',
        status: 'failed',
        timestamp: '2024-01-14T16:00:00Z',
        duration: 7200,
        details: 'Ballistic calculation time exceeded 100ms threshold at high temperatures',
        artifacts: ['fcs-analysis.pdf'],
        mbseTool: 'capella',
        simulationTool: 'matlab',
        parameters: { rangeAccuracy: '±5m', ballisticCalcTime: '<100ms', windSensorAccuracy: '±2m/s', cantTiltAccuracy: '±0.1°' },
        sysmlElementId: 'fire-control-subsystem',
        modelVersion: 'v1.8',
        modelChanged: true,
        metrics: { calcTime: 125, rangeAccuracy: '±4m', windAccuracy: '±1.8m/s' }
      }
    ],
    traceability: {
      requirementId: 'REQ-XM30-FCS-001',
      componentId: 'xm30-fire-control',
      sysmlElementId: 'fire-control-subsystem',
      diagramId: 'xm30-fire-control-bdd'
    }
  },
  {
    id: 'TEST-XM30-004',
    name: 'XM30 Active Protection System Radar Test (DEMO)',
    description: 'Test APS radar array for hemispheric threat detection',
    type: 'system',
    status: 'passed',
    requirements: ['REQ-XM30-APS-001'],
    components: ['xm30-aps-radar'],
    artifacts: ['aps-radar-report.pdf'],
    sysmlElementId: 'aps-subsystem',
    mbseTool: 'rhapsody',
    simulationTool: 'custom',
    testType: 'electromagnetic',
    parameters: { 
      detectionRange: '300m', 
      coverage: '360°', 
      threatTypes: ['RPG', 'ATGM', 'HEAT'],
      responseTime: '<50ms'
    },
    usdFileUrl: '/models/xm30/sensors/aps-radar.usd',
    runHistory: [
      {
        id: 'run-xm30-004-1',
        testCaseId: 'TEST-XM30-004',
        status: 'passed',
        timestamp: '2024-01-13T10:30:00Z',
        duration: 5400,
        details: 'APS radar successfully detected and classified all threat types',
        artifacts: ['aps-analysis.pdf'],
        mbseTool: 'rhapsody',
        simulationTool: 'custom',
        parameters: { detectionRange: '300m', coverage: '360°', threatTypes: ['RPG', 'ATGM', 'HEAT'], responseTime: '<50ms' },
        sysmlElementId: 'aps-subsystem',
        modelVersion: 'v2.0',
        modelChanged: false,
        metrics: { detectionRange: 320, responseTime: 45, threatDetection: '100%' }
      }
    ],
    traceability: {
      requirementId: 'REQ-XM30-APS-001',
      componentId: 'xm30-aps-radar',
      sysmlElementId: 'aps-subsystem',
      diagramId: 'xm30-protection-bdd'
    }
  },
  {
    id: 'TEST-XM30-005',
    name: 'XM30 MUM-T UAS Video Feed Test (DEMO)',
    description: 'Test manned-unmanned teaming uplinks for UAS video feeds',
    type: 'integration',
    status: 'passed',
    requirements: ['REQ-XM30-MUMT-001'],
    components: ['xm30-mum-t-system'],
    artifacts: ['mum-t-test-report.pdf'],
    sysmlElementId: 'mum-t-subsystem',
    mbseTool: 'enterprise-architect',
    simulationTool: 'omniverse',
    testType: 'performance',
    parameters: { 
      bandwidth: '100Mbps', 
      latency: '<50ms',
      videoQuality: '1080p',
      maxUAS: '4'
    },
    usdFileUrl: '/models/xm30/sensors/mum-t-system.usd',
    runHistory: [
      {
        id: 'run-xm30-005-1',
        testCaseId: 'TEST-XM30-005',
        status: 'passed',
        timestamp: '2024-01-12T14:15:00Z',
        duration: 4800,
        details: 'Successfully integrated 4 UAS video feeds with low latency',
        artifacts: ['mum-t-analysis.pdf'],
        mbseTool: 'enterprise-architect',
        simulationTool: 'omniverse',
        parameters: { bandwidth: '100Mbps', latency: '<50ms', videoQuality: '1080p', maxUAS: '4' },
        sysmlElementId: 'mum-t-subsystem',
        modelVersion: 'v1.5',
        modelChanged: false,
        metrics: { latency: 42, bandwidth: '95Mbps', videoQuality: '1080p' }
      }
    ],
    traceability: {
      requirementId: 'REQ-XM30-MUMT-001',
      componentId: 'xm30-mum-t-system',
      sysmlElementId: 'mum-t-subsystem',
      diagramId: 'xm30-communications-bdd'
    }
  },

  // Bradley Sensor Test Cases - ACTIVE (Camera/Lidar only)
  {
    id: 'TEST-BRADLEY-001',
    name: 'Bradley IBAS Gunner Sight Test',
    description: 'Test Improved Bradley Acquisition System with FLIR and laser rangefinder',
    type: 'system',
    status: 'passed',
    requirements: ['REQ-BRADLEY-IBAS-001'],
    components: ['bradley-ibas'],
    artifacts: ['ibas-test-report.pdf'],
    sysmlElementId: 'bradley-ibas-subsystem',
    mbseTool: 'cameo',
    simulationTool: 'ansys',
    testType: 'thermal-load',
    parameters: { 
      detectionRange: '4000m', 
      thermalSensitivity: '0.1°C',
      laserRange: '8000m',
      stabilization: '±0.1mrad'
    },
    usdFileUrl: '/models/bradley/sensors/ibas.usd',
    runHistory: [
      {
        id: 'run-bradley-001-1',
        testCaseId: 'TEST-BRADLEY-001',
        status: 'passed',
        timestamp: '2024-01-15T11:00:00Z',
        duration: 3600,
        details: 'IBAS system meets all performance requirements',
        artifacts: ['ibas-analysis.pdf'],
        mbseTool: 'cameo',
        simulationTool: 'ansys',
        parameters: { detectionRange: '4000m', thermalSensitivity: '0.1°C', laserRange: '8000m', stabilization: '±0.1mrad' },
        sysmlElementId: 'bradley-ibas-subsystem',
        modelVersion: 'v3.2',
        modelChanged: false,
        metrics: { detectionRange: 4200, thermalSensitivity: '0.08°C', stabilization: '±0.08mrad' }
      }
    ],
    traceability: {
      requirementId: 'REQ-BRADLEY-IBAS-001',
      componentId: 'bradley-ibas',
      sysmlElementId: 'bradley-ibas-subsystem',
      diagramId: 'bradley-fire-control-bdd'
    }
  },
  {
    id: 'TEST-BRADLEY-002',
    name: 'Bradley Commander Independent Viewer Test',
    description: 'Test CIV with thermal imager and laser rangefinder',
    type: 'integration',
    status: 'running',
    requirements: ['REQ-BRADLEY-CIV-001'],
    components: ['bradley-civ'],
    artifacts: ['civ-test-setup.pdf'],
    sysmlElementId: 'bradley-civ-subsystem',
    mbseTool: 'capella',
    simulationTool: 'omniverse',
    testType: 'performance',
    parameters: { 
      fieldOfView: '40°x30°', 
      thermalRange: '-40°C to +70°C',
      dayCamera: 'HD',
      laserRange: '6000m'
    },
    usdFileUrl: '/models/bradley/sensors/civ.usd',
    runHistory: [],
    traceability: {
      requirementId: 'REQ-BRADLEY-CIV-001',
      componentId: 'bradley-civ',
      sysmlElementId: 'bradley-civ-subsystem',
      diagramId: 'bradley-fire-control-bdd'
    }
  },
  {
    id: 'TEST-BRADLEY-003',
    name: 'Bradley M242 Chain Gun Stabilization Test (DEMO)',
    description: 'Test weapon stabilization system sensors and control',
    type: 'system',
    status: 'passed',
    requirements: ['REQ-BRADLEY-M242-001'],
    components: ['bradley-m242'],
    artifacts: ['m242-test-report.pdf'],
    sysmlElementId: 'bradley-m242-subsystem',
    mbseTool: 'rhapsody',
    simulationTool: 'matlab',
    testType: 'structural',
    parameters: { 
      stabilizationAccuracy: '±0.2mrad', 
      slewRate: '60°/sec',
      elevationRange: '-10° to +60°',
      azimuthRange: '360°'
    },
    usdFileUrl: '/models/bradley/sensors/m242.usd',
    runHistory: [
      {
        id: 'run-bradley-003-1',
        testCaseId: 'TEST-BRADLEY-003',
        status: 'passed',
        timestamp: '2024-01-14T13:45:00Z',
        duration: 4200,
        details: 'M242 stabilization system performs within specifications',
        artifacts: ['m242-analysis.pdf'],
        mbseTool: 'rhapsody',
        simulationTool: 'matlab',
        parameters: { stabilizationAccuracy: '±0.2mrad', slewRate: '60°/sec', elevationRange: '-10° to +60°', azimuthRange: '360°' },
        sysmlElementId: 'bradley-m242-subsystem',
        modelVersion: 'v2.8',
        modelChanged: false,
        metrics: { stabilizationAccuracy: '±0.18mrad', slewRate: 62, elevationRange: '-10° to +60°' }
      }
    ],
    traceability: {
      requirementId: 'REQ-BRADLEY-M242-001',
      componentId: 'bradley-m242',
      sysmlElementId: 'bradley-m242-subsystem',
      diagramId: 'bradley-weapons-bdd'
    }
  },
  {
    id: 'TEST-BRADLEY-004',
    name: 'Bradley FBCB2 Battle Command Test (DEMO)',
    description: 'Test Force XXI Battle Command Brigade and Below system',
    type: 'integration',
    status: 'passed',
    requirements: ['REQ-BRADLEY-FBCB2-001'],
    components: ['bradley-fbcb2'],
    artifacts: ['fbcb2-test-report.pdf'],
    sysmlElementId: 'bradley-fbcb2-subsystem',
    mbseTool: 'enterprise-architect',
    simulationTool: 'custom',
    testType: 'performance',
    parameters: { 
      dataRate: '9600bps', 
      positionAccuracy: '±10m',
      blueForceTracking: 'Real-time',
      mapOverlay: 'Tactical'
    },
    usdFileUrl: '/models/bradley/sensors/fbcb2.usd',
    runHistory: [
      {
        id: 'run-bradley-004-1',
        testCaseId: 'TEST-BRADLEY-004',
        status: 'passed',
        timestamp: '2024-01-13T09:30:00Z',
        duration: 3600,
        details: 'FBCB2 system provides reliable blue force tracking',
        artifacts: ['fbcb2-analysis.pdf'],
        mbseTool: 'enterprise-architect',
        simulationTool: 'custom',
        parameters: { dataRate: '9600bps', positionAccuracy: '±10m', blueForceTracking: 'Real-time', mapOverlay: 'Tactical' },
        sysmlElementId: 'bradley-fbcb2-subsystem',
        modelVersion: 'v4.1',
        modelChanged: false,
        metrics: { dataRate: '9600bps', positionAccuracy: '±8m', updateRate: '2Hz' }
      }
    ],
    traceability: {
      requirementId: 'REQ-BRADLEY-FBCB2-001',
      componentId: 'bradley-fbcb2',
      sysmlElementId: 'bradley-fbcb2-subsystem',
      diagramId: 'bradley-communications-bdd'
    }
  },
  {
    id: 'TEST-BRADLEY-005',
    name: 'Bradley Driver Vision Enhancer Test (DEMO)',
    description: 'Test DVE thermal imaging for driver situational awareness',
    type: 'system',
    status: 'failed',
    requirements: ['REQ-BRADLEY-DVE-001'],
    components: ['bradley-dve'],
    artifacts: ['dve-test-report.pdf'],
    sysmlElementId: 'bradley-dve-subsystem',
    mbseTool: 'cameo',
    simulationTool: 'ansys',
    testType: 'thermal-load',
    parameters: { 
      fieldOfView: '60°x40°', 
      detectionRange: '200m',
      thermalSensitivity: '0.2°C',
      displayResolution: '640x480'
    },
    usdFileUrl: '/models/bradley/sensors/dve.usd',
    runHistory: [
      {
        id: 'run-bradley-005-1',
        testCaseId: 'TEST-BRADLEY-005',
        status: 'failed',
        timestamp: '2024-01-12T15:20:00Z',
        duration: 3000,
        details: 'DVE thermal sensitivity degraded at high temperatures',
        artifacts: ['dve-analysis.pdf'],
        mbseTool: 'cameo',
        simulationTool: 'ansys',
        parameters: { fieldOfView: '60°x40°', detectionRange: '200m', thermalSensitivity: '0.2°C', displayResolution: '640x480' },
        sysmlElementId: 'bradley-dve-subsystem',
        modelVersion: 'v2.3',
        modelChanged: true,
        metrics: { thermalSensitivity: '0.3°C', detectionRange: 180, fieldOfView: '60°x40°' }
      }
    ],
    traceability: {
      requirementId: 'REQ-BRADLEY-DVE-001',
      componentId: 'bradley-dve',
      sysmlElementId: 'bradley-dve-subsystem',
      diagramId: 'bradley-sensors-bdd'
    }
  }
]

export default function OperatorFlow() {
  const [state, setState] = useState<TestCaseManagementState>({
    selectedTestCase: null,
    selectedDiagram: null,
    filters: {},
    viewMode: 'table',
    showCreateWizard: false,
    showResultsPanel: false
  })

  const [filteredTestCases, setFilteredTestCases] = useState<MBSE_TestCase[]>(mockTestCases)
  const [automationStatus, setAutomationStatus] = useState({
    activeTests: 2,
    queueLength: 5,
    lastUpdate: new Date().toLocaleTimeString(),
    systemHealth: 'operational'
  })

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setAutomationStatus(prev => ({
        ...prev,
        lastUpdate: new Date().toLocaleTimeString(),
        activeTests: Math.floor(Math.random() * 3) + 1
      }))
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-success-500" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-error-500" />
      case 'running':
        return <Activity className="w-5 h-5 text-warning-500 animate-pulse" />
      case 'blocked':
        return <AlertTriangle className="w-5 h-5 text-error-500" />
      default:
        return <Clock className="w-5 h-5 text-foundry-400" />
    }
  }

  const getTestTypeIcon = (type: Test_Type) => {
    switch (type) {
      case 'thermal-load':
        return <Thermometer className="w-4 h-4" />
      case 'power-draw':
        return <Zap className="w-4 h-4" />
      case 'impact':
        return <Target className="w-4 h-4" />
      case 'structural':
        return <Shield className="w-4 h-4" />
      case 'electromagnetic':
        return <Wifi className="w-4 h-4" />
      case 'performance':
        return <Cpu className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const handleTestCaseClick = (testCase: MBSE_TestCase) => {
    setState(prev => ({
      ...prev,
      selectedTestCase: testCase,
      showResultsPanel: true
    }))
  }

  const handleCreateTest = () => {
    setState(prev => ({
      ...prev,
      showCreateWizard: true
    }))
  }

  const handleRerunTest = (testCase: MBSE_TestCase) => {
    console.log('Rerunning test:', testCase.id)
    // In a real implementation, this would trigger the automation pipeline
  }

  return (
    <div className="space-y-6">
      {/* 🎯 SUMMARY: Test and Evaluation (T&E) Management System */}
      <div className="bg-gradient-to-r from-accent-900/20 to-foundry-900 border border-accent-800 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-3">
          <div className="text-2xl">🎯</div>
          <h1 className="text-xl font-bold text-foundry-100">Test and Evaluation (T&E) Management System</h1>
        </div>
        <p className="text-foundry-300 mb-4">
          This T&E system supports comprehensive test and evaluation activities for military systems like the XM30 and Bradley Fighting Vehicle, 
          integrated with MBSE tools such as Cameo, Rhapsody, or Capella. It enables T&E operators to:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="text-lg">📋</div>
            <span className="text-foundry-300">Define T&E procedures tied to SysML blocks and USD components</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-lg">⚙️</div>
            <span className="text-foundry-300">Execute automated T&E in simulation environments like Omniverse or Ansys</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-lg">📊</div>
            <span className="text-foundry-300">Evaluate results and trace them back to MBSE artifacts</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-lg">🔁</div>
            <span className="text-foundry-300">Track evaluation status and re-test as models evolve</span>
          </div>
        </div>
      </div>

      {/* 🚦 Live T&E Execution Monitor */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
            <h2 className="text-lg font-semibold text-foundry-100">Live T&E Execution Monitor</h2>
          </div>
          <div className="flex items-center space-x-4 text-sm text-foundry-400">
            <span>Last Update: {automationStatus.lastUpdate}</span>
            <span>System: {automationStatus.systemHealth}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-foundry-800 p-3 rounded border border-foundry-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-foundry-400 text-sm">Active Evaluations</p>
                <p className="text-xl font-bold text-warning-500">{automationStatus.activeTests}</p>
              </div>
              <Activity className="w-4 h-4 text-warning-500 animate-pulse" />
            </div>
          </div>
          <div className="bg-foundry-800 p-3 rounded border border-foundry-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-foundry-400 text-sm">T&E Queue</p>
                <p className="text-xl font-bold text-accent-500">{automationStatus.queueLength}</p>
              </div>
              <Clock className="w-4 h-4 text-accent-500" />
            </div>
          </div>
          <div className="bg-foundry-800 p-3 rounded border border-foundry-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-foundry-400 text-sm">Pass Rate</p>
                <p className="text-xl font-bold text-success-500">
                  {Math.round((mockTestCases.filter(t => t.status === 'passed').length / mockTestCases.length) * 100)}%
                </p>
              </div>
              <CheckCircle className="w-4 h-4 text-success-500" />
            </div>
          </div>
          <div className="bg-foundry-800 p-3 rounded border border-foundry-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-foundry-400 text-sm">Total Evaluations</p>
                <p className="text-xl font-bold text-foundry-100">{mockTestCases.length}</p>
              </div>
              <BarChart3 className="w-4 h-4 text-foundry-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Platform Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-foundry-900 p-4 rounded-lg border border-foundry-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-medium text-foundry-100">XM30 Platform</h3>
            <div className="text-sm text-accent-400">Next Generation</div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-foundry-400">T&E Procedures:</span>
              <span className="text-foundry-100">{mockTestCases.filter(t => t.id.includes('XM30')).length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-foundry-400">Pass Rate:</span>
              <span className="text-success-500">
                {Math.round((mockTestCases.filter(t => t.id.includes('XM30') && t.status === 'passed').length / 
                  mockTestCases.filter(t => t.id.includes('XM30')).length) * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-foundry-400">Active Evaluations:</span>
              <span className="text-warning-500">
                {mockTestCases.filter(t => t.id.includes('XM30') && t.status === 'running').length}
              </span>
            </div>
          </div>
        </div>
        <div className="bg-foundry-900 p-4 rounded-lg border border-foundry-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-medium text-foundry-100">Bradley Platform</h3>
            <div className="text-sm text-warning-400">Legacy System</div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-foundry-400">T&E Procedures:</span>
              <span className="text-foundry-100">{mockTestCases.filter(t => t.id.includes('BRADLEY')).length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-foundry-400">Pass Rate:</span>
              <span className="text-success-500">
                {Math.round((mockTestCases.filter(t => t.id.includes('BRADLEY') && t.status === 'passed').length / 
                  mockTestCases.filter(t => t.id.includes('BRADLEY')).length) * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-foundry-400">Active Evaluations:</span>
              <span className="text-warning-500">
                {mockTestCases.filter(t => t.id.includes('BRADLEY') && t.status === 'running').length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between bg-foundry-900 p-4 rounded-lg border border-foundry-800">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleCreateTest}
            className="flex items-center px-4 py-2 bg-accent-600 text-white rounded-lg hover:bg-accent-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Execute T&E Procedure
          </button>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-foundry-400" />
            <select className="bg-foundry-800 text-foundry-100 px-3 py-1 rounded border border-foundry-700">
              <option>All Status</option>
              <option>Passed</option>
              <option>Failed</option>
              <option>Running</option>
              <option>Pending</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-foundry-400" />
            <select className="bg-foundry-800 text-foundry-100 px-3 py-1 rounded border border-foundry-700">
              <option>All MBSE Tools</option>
              <option>Cameo</option>
              <option>Capella</option>
              <option>Rhapsody</option>
              <option>Enterprise Architect</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-foundry-400" />
            <select className="bg-foundry-800 text-foundry-100 px-3 py-1 rounded border border-foundry-700">
              <option>All Vehicles</option>
              <option>XM30</option>
              <option>Bradley</option>
            </select>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setState(prev => ({ ...prev, viewMode: 'table' }))}
            className={`p-2 rounded ${state.viewMode === 'table' ? 'bg-accent-600 text-white' : 'text-foundry-400 hover:text-foundry-100'}`}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setState(prev => ({ ...prev, viewMode: 'cards' }))}
            className={`p-2 rounded ${state.viewMode === 'cards' ? 'bg-accent-600 text-white' : 'text-foundry-400 hover:text-foundry-100'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Test Cases Table */}
      {state.viewMode === 'table' && (
        <div className="bg-foundry-900 rounded-lg border border-foundry-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-foundry-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">T&E Procedure</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">Platform</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">MBSE Tool</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">Executions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">Last Execution</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">Linked Component</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-foundry-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-foundry-800">
                {filteredTestCases.map((testCase) => (
                  <tr 
                    key={testCase.id}
                    className="hover:bg-foundry-800 cursor-pointer"
                    onClick={() => handleTestCaseClick(testCase)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusIcon(testCase.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-foundry-100">{testCase.id}</div>
                        <div className="text-sm text-foundry-400">{testCase.name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        testCase.id.includes('XM30') 
                          ? 'bg-accent-900 text-accent-300' 
                          : 'bg-warning-900 text-warning-300'
                      }`}>
                        {testCase.id.includes('XM30') ? 'XM30' : 'Bradley'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getTestTypeIcon(testCase.testType)}
                        <span className="ml-2 text-sm text-foundry-300 capitalize">
                          {testCase.testType.replace('-', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foundry-300 capitalize">
                      {testCase.mbseTool}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foundry-300">
                      {testCase.runHistory.length}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foundry-300">
                      {testCase.runHistory.length > 0 
                        ? new Date(testCase.runHistory[0].timestamp).toLocaleDateString()
                        : 'Never'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 text-foundry-400 mr-2" />
                        <span className="text-sm text-foundry-300">
                          {mockSysMLElements.find(e => e.id === testCase.sysmlElementId)?.name || 'Unknown'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button 
                          className="text-accent-400 hover:text-accent-300"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleTestCaseClick(testCase)
                          }}
                          title="View Evaluation Results"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          className="text-foundry-400 hover:text-foundry-300"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRerunTest(testCase)
                          }}
                          title="Re-execute T&E Procedure"
                        >
                          <RefreshCw className="w-4 h-4" />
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

      {/* Test Cases Cards */}
      {state.viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTestCases.map((testCase) => (
            <div
              key={testCase.id}
              className="bg-foundry-900 p-4 rounded-lg border border-foundry-800 hover:border-accent-600 cursor-pointer transition-colors"
              onClick={() => handleTestCaseClick(testCase)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center">
                  {getStatusIcon(testCase.status)}
                  <span className="ml-2 text-sm font-medium text-foundry-100">{testCase.id}</span>
                </div>
                <div className="flex items-center">
                  {getTestTypeIcon(testCase.testType)}
                </div>
              </div>
              <h3 className="text-lg font-medium text-foundry-100 mb-2">{testCase.name}</h3>
              <p className="text-sm text-foundry-400 mb-3">{testCase.description}</p>
              
              <div className="flex items-center mb-3">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  testCase.id.includes('XM30') 
                    ? 'bg-accent-900 text-accent-300' 
                    : 'bg-warning-900 text-warning-300'
                }`}>
                  {testCase.id.includes('XM30') ? 'XM30' : 'Bradley'}
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foundry-400">MBSE Tool:</span>
                  <span className="text-foundry-300 capitalize">{testCase.mbseTool}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foundry-400">Runs:</span>
                  <span className="text-foundry-300">{testCase.runHistory.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foundry-400">Component:</span>
                  <span className="text-foundry-300">
                    {mockSysMLElements.find(e => e.id === testCase.sysmlElementId)?.name || 'Unknown'}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-foundry-800">
                <button 
                  className="text-accent-400 hover:text-accent-300 text-sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleTestCaseClick(testCase)
                  }}
                >
                  View Results
                </button>
                <button 
                  className="text-foundry-400 hover:text-foundry-300 text-sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRerunTest(testCase)
                  }}
                >
                  Re-execute
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results Panel */}
      {state.showResultsPanel && state.selectedTestCase && (
        <TestResultPanel 
          testCase={state.selectedTestCase}
          onClose={() => setState(prev => ({ ...prev, showResultsPanel: false, selectedTestCase: null }))}
          onRerun={handleRerunTest}
        />
      )}

      {/* Create Test Wizard */}
      {state.showCreateWizard && (
        <CreateTestWizard 
          onClose={() => setState(prev => ({ ...prev, showCreateWizard: false }))}
        />
      )}
    </div>
  )
}

// Test Result Panel Component
function TestResultPanel({ testCase, onClose, onRerun }: { testCase: MBSE_TestCase, onClose: () => void, onRerun: (testCase: MBSE_TestCase) => void }) {
  const [selectedDiagram, setSelectedDiagram] = useState<SysMLDiagram | null>(null)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-success-500" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-error-500" />
      case 'running':
        return <Activity className="w-5 h-5 text-warning-500 animate-pulse" />
      case 'blocked':
        return <AlertTriangle className="w-5 h-5 text-error-500" />
      default:
        return <Clock className="w-5 h-5 text-foundry-400" />
    }
  }

  return (
    <div className="fixed inset-0 bg-foundry-900/80 flex items-center justify-center z-50">
      <div className="bg-foundry-900 w-full max-w-6xl h-5/6 rounded-lg border border-foundry-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-foundry-800">
          <div>
            <h2 className="text-xl font-bold text-foundry-100">{testCase.name}</h2>
            <p className="text-foundry-400">Test Results & SysML Traceability</p>
          </div>
          <button onClick={onClose} className="text-foundry-400 hover:text-foundry-100">
            <XCircle className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Test Results */}
          <div className="w-1/2 p-6 border-r border-foundry-800 overflow-y-auto">
            <div className="space-y-6">
              {/* Test Summary */}
              <div className="bg-foundry-800 p-4 rounded-lg">
                <h3 className="text-lg font-medium text-foundry-100 mb-3">Test Summary</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-foundry-400">Status:</span>
                    <span className="ml-2 text-foundry-100">{testCase.status}</span>
                  </div>
                  <div>
                    <span className="text-foundry-400">Type:</span>
                    <span className="ml-2 text-foundry-100 capitalize">{testCase.testType.replace('-', ' ')}</span>
                  </div>
                  <div>
                    <span className="text-foundry-400">MBSE Tool:</span>
                    <span className="ml-2 text-foundry-100 capitalize">{testCase.mbseTool}</span>
                  </div>
                  <div>
                    <span className="text-foundry-400">Simulation:</span>
                    <span className="ml-2 text-foundry-100 capitalize">{testCase.simulationTool}</span>
                  </div>
                </div>
              </div>

              {/* Latest Results */}
              {testCase.runHistory.length > 0 && (
                <div className="bg-foundry-800 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-foundry-100 mb-3">Latest Results</h3>
                  <div className="space-y-3">
                    {testCase.runHistory.slice(0, 3).map((run) => (
                      <div key={run.id} className="border border-foundry-700 rounded p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-foundry-100">
                            {new Date(run.timestamp).toLocaleString()}
                          </span>
                          {getStatusIcon(run.status)}
                        </div>
                        <p className="text-sm text-foundry-400 mb-2">{run.details}</p>
                        {Object.entries(run.metrics).map(([key, value]) => (
                          <div key={key} className="flex justify-between text-sm">
                            <span className="text-foundry-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                            <span className="text-foundry-100">{value}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-3">
                <button 
                  className="flex items-center px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRerun(testCase)
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Rerun Test
                </button>
                <button className="flex items-center px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
                  <Download className="w-4 h-4 mr-2" />
                  Export Results
                </button>
                <button className="flex items-center px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open in MBSE Tool
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel - SysML Diagrams */}
          <div className="w-1/2 p-6 overflow-y-auto">
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-foundry-100">SysML Traceability</h3>
              
              {/* Diagram Selector */}
              <div className="flex space-x-2">
                {mockSysMLDiagrams.map((diagram) => (
                  <button
                    key={diagram.id}
                    onClick={() => setSelectedDiagram(diagram)}
                    className={`px-3 py-1 rounded text-sm ${
                      selectedDiagram?.id === diagram.id
                        ? 'bg-accent-600 text-white'
                        : 'bg-foundry-800 text-foundry-300 hover:bg-foundry-700'
                    }`}
                  >
                    {diagram.type.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Diagram Viewer */}
              {selectedDiagram && (
                <SysMLDiagramViewer 
                  diagram={selectedDiagram}
                  highlightedElement={testCase.sysmlElementId}
                  onElementClick={(element) => {
                    console.log('Clicked element:', element)
                    // Handle element click - could open properties panel, etc.
                  }}
                />
              )}

              {/* Traceability Path */}
              <div className="bg-foundry-800 p-4 rounded-lg">
                <h4 className="text-md font-medium text-foundry-100 mb-3">Traceability Path</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center">
                    <span className="text-foundry-400">Requirement:</span>
                    <span className="ml-2 text-foundry-100">REQ-{testCase.traceability.requirementId}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-foundry-400">→ Component:</span>
                    <span className="ml-2 text-foundry-100">
                      {mockSysMLElements.find(e => e.id === testCase.traceability.componentId)?.name}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-foundry-400">→ SysML Element:</span>
                    <span className="ml-2 text-foundry-100">
                      {mockSysMLElements.find(e => e.id === testCase.traceability.sysmlElementId)?.name}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-foundry-400">→ Test Case:</span>
                    <span className="ml-2 text-foundry-100">{testCase.id}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Create Test Wizard Component
function CreateTestWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    platform: 'xm30' as 'xm30' | 'bradley',
    component: '',
    sysmlElement: '',
    mbseTool: 'cameo' as MBSE_Tool,
    simulationTool: 'omniverse' as Simulation_Tool,
    testType: 'thermal-load' as Test_Type,
    parameters: {},
    scheduleType: 'run-now' as 'run-now' | 'schedule-later',
    scheduledTime: ''
  })

  return (
    <div className="fixed inset-0 bg-foundry-900/80 flex items-center justify-center z-50">
      <div className="bg-foundry-900 w-full max-w-2xl rounded-lg border border-foundry-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-foundry-800">
          <div>
            <h2 className="text-xl font-bold text-foundry-100">T&E Procedure Execution Setup</h2>
            <p className="text-foundry-400">Step {step} of 5 - Configure T&E execution pipeline</p>
          </div>
          <button onClick={onClose} className="text-foundry-400 hover:text-foundry-100">
            <XCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Wizard Content */}
        <div className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Platform & T&E Procedure Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Platform</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData(prev => ({ ...prev, platform: e.target.value as 'xm30' | 'bradley' }))}
                    className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                  >
                    <option value="xm30">XM30 (Next Generation)</option>
                    <option value="bradley">Bradley (Legacy)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">T&E Procedure Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                    placeholder="e.g., FLIR Thermal Load Evaluation"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                  rows={3}
                  placeholder="Describe the T&E procedure and evaluation criteria..."
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Component & SysML Linking</h3>
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-2">USD Component</label>
                <select
                  value={formData.component}
                  onChange={(e) => setFormData(prev => ({ ...prev, component: e.target.value }))}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                >
                  <option value="">Select USD component for evaluation...</option>
                  <option value="xm30/sensors/eo-ir-suite.usd">xm30/sensors/eo-ir-suite.usd</option>
                  <option value="xm30/sensors/flir-system.usd">xm30/sensors/flir-system.usd</option>
                  <option value="xm30/sensors/fire-control.usd">xm30/sensors/fire-control.usd</option>
                  <option value="xm30/sensors/aps-radar.usd">xm30/sensors/aps-radar.usd</option>
                  <option value="bradley/sensors/ibas.usd">bradley/sensors/ibas.usd</option>
                  <option value="bradley/sensors/civ.usd">bradley/sensors/civ.usd</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-2">SysML Element</label>
                <select
                  value={formData.sysmlElement}
                  onChange={(e) => setFormData(prev => ({ ...prev, sysmlElement: e.target.value }))}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                >
                  <option value="">Select SysML block for traceability...</option>
                  {mockSysMLElements.map((element) => (
                    <option key={element.id} value={element.id}>{element.name}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Tools & Evaluation Type</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">MBSE Tool</label>
                  <select
                    value={formData.mbseTool}
                    onChange={(e) => setFormData(prev => ({ ...prev, mbseTool: e.target.value as MBSE_Tool }))}
                    className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                  >
                    <option value="cameo">Cameo</option>
                    <option value="capella">Capella</option>
                    <option value="rhapsody">Rhapsody</option>
                    <option value="enterprise-architect">Enterprise Architect</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Simulation Tool</label>
                  <select
                    value={formData.simulationTool}
                    onChange={(e) => setFormData(prev => ({ ...prev, simulationTool: e.target.value as Simulation_Tool }))}
                    className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                  >
                    <option value="omniverse">Omniverse</option>
                    <option value="ansys">Ansys</option>
                    <option value="simcenter">Simcenter</option>
                    <option value="matlab">MATLAB</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-2">Evaluation Type</label>
                <select
                  value={formData.testType}
                  onChange={(e) => setFormData(prev => ({ ...prev, testType: e.target.value as Test_Type }))}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                >
                  <option value="thermal-load">Thermal Load</option>
                  <option value="impact">Impact</option>
                  <option value="power-draw">Power Draw</option>
                  <option value="structural">Structural</option>
                  <option value="electromagnetic">Electromagnetic</option>
                  <option value="environmental">Environmental</option>
                  <option value="performance">Performance</option>
                  <option value="reliability">Reliability</option>
                </select>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">T&E Execution Schedule</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Execution Type</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="scheduleType"
                        value="run-now"
                        checked={formData.scheduleType === 'run-now'}
                        onChange={(e) => setFormData(prev => ({ ...prev, scheduleType: e.target.value as 'run-now' | 'schedule-later' }))}
                        className="mr-2"
                      />
                      <span className="text-foundry-100">Execute Now (Add to T&E queue)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="scheduleType"
                        value="schedule-later"
                        checked={formData.scheduleType === 'schedule-later'}
                        onChange={(e) => setFormData(prev => ({ ...prev, scheduleType: e.target.value as 'run-now' | 'schedule-later' }))}
                        className="mr-2"
                      />
                      <span className="text-foundry-100">Schedule for Later</span>
                    </label>
                  </div>
                </div>
                {formData.scheduleType === 'schedule-later' && (
                  <div>
                    <label className="block text-sm font-medium text-foundry-300 mb-2">Scheduled Time</label>
                    <input
                      type="datetime-local"
                      value={formData.scheduledTime}
                      onChange={(e) => setFormData(prev => ({ ...prev, scheduledTime: e.target.value }))}
                      className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Review & Execute T&E</h3>
              <div className="bg-foundry-800 p-4 rounded-lg space-y-3">
                <div className="flex justify-between">
                  <span className="text-foundry-400">Platform:</span>
                  <span className="text-foundry-100 capitalize">{formData.platform}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foundry-400">T&E Procedure:</span>
                  <span className="text-foundry-100">{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foundry-400">Component:</span>
                  <span className="text-foundry-100">{formData.component}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foundry-400">SysML Element:</span>
                  <span className="text-foundry-100">{formData.sysmlElement}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foundry-400">MBSE Tool:</span>
                  <span className="text-foundry-100 capitalize">{formData.mbseTool}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foundry-400">Simulation Tool:</span>
                  <span className="text-foundry-100 capitalize">{formData.simulationTool}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foundry-400">Evaluation Type:</span>
                  <span className="text-foundry-100 capitalize">{formData.testType.replace('-', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foundry-400">Execution:</span>
                  <span className="text-foundry-100 capitalize">{formData.scheduleType.replace('-', ' ')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <button
              onClick={() => setStep(prev => Math.max(1, prev - 1))}
              disabled={step === 1}
              className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 disabled:opacity-50"
            >
              Previous
            </button>
            {step < 5 ? (
              <button
                onClick={() => setStep(prev => prev + 1)}
                className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
              >
                Next
              </button>
            ) : (
              <button
                onClick={() => {
                  // Handle automated test execution
                  console.log('Executing automated test:', formData)
                  onClose()
                }}
                className="px-4 py-2 bg-success-600 text-white rounded hover:bg-success-700"
              >
                {formData.scheduleType === 'run-now' ? 'Execute T&E Now' : 'Schedule T&E'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 