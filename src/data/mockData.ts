import { Project, VModelStage, Requirement, Component, TestCase, Artifact, TestResult } from '../types/mbse'

// XM-30 Test Project with Focused Sensor Suite
export const mockProject: Project = {
  id: 'xm30-test-project',
  name: 'XM-30 Sensor Integration Test',
  description: 'Comprehensive testing and validation of XM-30 combat vehicle sensor suite including Lidar, EO/IR cameras, radar, GPS, and IMU systems',
  status: 'active',
  startDate: '2024-01-15',
  stakeholders: [
    'Army Test and Evaluation Command',
    'Program Executive Office Ground Combat Systems',
    'Army Futures Command',
    'Defense Advanced Research Projects Agency'
  ],
  requirements: [
    {
      id: 'REQ-SENSOR-001',
      title: '360° Lidar Sensor Coverage',
      description: 'High-resolution Lidar system providing 360-degree coverage for obstacle detection and terrain mapping',
      type: 'functional',
      priority: 'critical',
      status: 'approved',
      source: 'XM-30 Sensor Requirements',
      owner: 'ATEC Test Directorate',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        parent: [],
        children: ['SYS-LIDAR-001'],
        components: ['COMP-LIDAR-001'],
        tests: ['TEST-LIDAR-001']
      },
      tags: ['lidar', 'sensors', 'detection']
    },
    {
      id: 'REQ-SENSOR-002',
      title: 'Multi-Spectral Camera System',
      description: 'EO/IR camera suite with day/night capability for target identification and situational awareness',
      type: 'functional',
      priority: 'critical',
      status: 'approved',
      source: 'XM-30 Sensor Requirements',
      owner: 'ATEC Test Directorate',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        parent: [],
        children: ['SYS-CAMERA-001'],
        components: ['COMP-CAMERA-001'],
        tests: ['TEST-CAMERA-001']
      },
      tags: ['camera', 'eo-ir', 'targeting']
    },
    {
      id: 'REQ-SENSOR-003',
      title: 'Advanced Radar System',
      description: 'Multi-mode radar for threat detection, tracking, and classification in all weather conditions',
      type: 'functional',
      priority: 'critical',
      status: 'approved',
      source: 'XM-30 Sensor Requirements',
      owner: 'ATEC Test Directorate',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        parent: [],
        children: ['SYS-RADAR-001'],
        components: ['COMP-RADAR-001'],
        tests: ['TEST-RADAR-001']
      },
      tags: ['radar', 'threat-detection', 'tracking']
    },
    {
      id: 'REQ-SENSOR-004',
      title: 'Precision GPS Navigation',
      description: 'Military-grade GPS with enhanced accuracy for precise navigation and positioning',
      type: 'functional',
      priority: 'high',
      status: 'approved',
      source: 'XM-30 Sensor Requirements',
      owner: 'ATEC Test Directorate',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        parent: [],
        children: ['SYS-GPS-001'],
        components: ['COMP-GPS-001'],
        tests: ['TEST-GPS-001']
      },
      tags: ['gps', 'navigation', 'positioning']
    },
    {
      id: 'REQ-SENSOR-005',
      title: 'Inertial Measurement Unit',
      description: 'High-accuracy IMU for vehicle orientation, motion tracking, and sensor stabilization',
      type: 'functional',
      priority: 'high',
      status: 'approved',
      source: 'XM-30 Sensor Requirements',
      owner: 'ATEC Test Directorate',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        parent: [],
        children: ['SYS-IMU-001'],
        components: ['COMP-IMU-001'],
        tests: ['TEST-IMU-001']
      },
      tags: ['imu', 'orientation', 'stabilization']
    }
  ],
  components: [
    {
      id: 'COMP-LIDAR-001',
      name: 'XM30_Lidar_System',
      type: 'sensor',
      description: '360-degree Lidar sensor with 100m range and 0.1° angular resolution',
      status: 'testing',
      requirements: ['REQ-SENSOR-001'],
      artifacts: ['ART-LIDAR-001', 'ART-LIDAR-002'],
      children: ['COMP-LIDAR-001A', 'COMP-LIDAR-001B'],
      parent: null
    },
    {
      id: 'COMP-CAMERA-001',
      name: 'XM30_Camera_Suite',
      type: 'sensor',
      description: 'Multi-spectral EO/IR camera array with 4K resolution and thermal imaging',
      status: 'testing',
      requirements: ['REQ-SENSOR-002'],
      artifacts: ['ART-CAMERA-001', 'ART-CAMERA-002'],
      children: ['COMP-CAMERA-001A', 'COMP-CAMERA-001B'],
      parent: null
    },
    {
      id: 'COMP-RADAR-001',
      name: 'XM30_Radar_System',
      type: 'sensor',
      description: 'Multi-mode radar with threat detection and tracking capabilities',
      status: 'testing',
      requirements: ['REQ-SENSOR-003'],
      artifacts: ['ART-RADAR-001', 'ART-RADAR-002'],
      children: ['COMP-RADAR-001A', 'COMP-RADAR-001B'],
      parent: null
    },
    {
      id: 'COMP-GPS-001',
      name: 'XM30_GPS_System',
      type: 'sensor',
      description: 'Military-grade GPS with enhanced accuracy and anti-jamming capabilities',
      status: 'testing',
      requirements: ['REQ-SENSOR-004'],
      artifacts: ['ART-GPS-001'],
      children: [],
      parent: null
    },
    {
      id: 'COMP-IMU-001',
      name: 'XM30_IMU_System',
      type: 'sensor',
      description: 'High-accuracy inertial measurement unit for vehicle orientation and motion',
      status: 'testing',
      requirements: ['REQ-SENSOR-005'],
      artifacts: ['ART-IMU-001'],
      children: [],
      parent: null
    }
  ],
  testCases: [
    {
      id: 'TEST-LIDAR-001',
      name: 'Lidar Range and Accuracy Test',
      description: 'Test Lidar system range, accuracy, and 360-degree coverage',
      type: 'performance',
      status: 'in-progress',
      requirements: ['REQ-SENSOR-001'],
      components: ['COMP-LIDAR-001'],
      artifacts: ['ART-LIDAR-TEST-001'],
      priority: 'high',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        requirementId: 'REQ-SENSOR-001',
        componentId: 'COMP-LIDAR-001',
        sysmlElementId: 'lidar-subsystem',
        diagramId: 'xm30-sensors-bdd'
      }
    },
    {
      id: 'TEST-CAMERA-001',
      name: 'Camera Resolution and Detection Test',
      description: 'Test EO/IR camera resolution, target detection, and day/night performance',
      type: 'performance',
      status: 'in-progress',
      requirements: ['REQ-SENSOR-002'],
      components: ['COMP-CAMERA-001'],
      artifacts: ['ART-CAMERA-TEST-001'],
      priority: 'high',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        requirementId: 'REQ-SENSOR-002',
        componentId: 'COMP-CAMERA-001',
        sysmlElementId: 'camera-subsystem',
        diagramId: 'xm30-sensors-bdd'
      }
    },
    {
      id: 'TEST-RADAR-001',
      name: 'Radar Detection and Tracking Test',
      description: 'Test radar threat detection, tracking accuracy, and classification',
      type: 'performance',
      status: 'in-progress',
      requirements: ['REQ-SENSOR-003'],
      components: ['COMP-RADAR-001'],
      artifacts: ['ART-RADAR-TEST-001'],
      priority: 'high',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        requirementId: 'REQ-SENSOR-003',
        componentId: 'COMP-RADAR-001',
        sysmlElementId: 'radar-subsystem',
        diagramId: 'xm30-sensors-bdd'
      }
    },
    {
      id: 'TEST-GPS-001',
      name: 'GPS Accuracy and Anti-Jamming Test',
      description: 'Test GPS positioning accuracy and anti-jamming capabilities',
      type: 'performance',
      status: 'in-progress',
      requirements: ['REQ-SENSOR-004'],
      components: ['COMP-GPS-001'],
      artifacts: ['ART-GPS-TEST-001'],
      priority: 'medium',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        requirementId: 'REQ-SENSOR-004',
        componentId: 'COMP-GPS-001',
        sysmlElementId: 'gps-subsystem',
        diagramId: 'xm30-sensors-bdd'
      }
    },
    {
      id: 'TEST-IMU-001',
      name: 'IMU Orientation and Motion Test',
      description: 'Test IMU accuracy for vehicle orientation and motion tracking',
      type: 'performance',
      status: 'in-progress',
      requirements: ['REQ-SENSOR-005'],
      components: ['COMP-IMU-001'],
      artifacts: ['ART-IMU-TEST-001'],
      priority: 'medium',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      traceability: {
        requirementId: 'REQ-SENSOR-005',
        componentId: 'COMP-IMU-001',
        sysmlElementId: 'imu-subsystem',
        diagramId: 'xm30-sensors-bdd'
      }
    }
  ],
  artifacts: [
    {
      id: 'ART-LIDAR-001',
      name: 'Lidar System Specification',
      type: 'specification',
      description: 'Technical specification for XM-30 Lidar sensor system',
      status: 'approved',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      url: '/artifacts/lidar-spec.pdf',
      components: ['COMP-LIDAR-001'],
      requirements: ['REQ-SENSOR-001']
    },
    {
      id: 'ART-CAMERA-001',
      name: 'Camera System Specification',
      type: 'specification',
      description: 'Technical specification for XM-30 EO/IR camera suite',
      status: 'approved',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      url: '/artifacts/camera-spec.pdf',
      components: ['COMP-CAMERA-001'],
      requirements: ['REQ-SENSOR-002']
    },
    {
      id: 'ART-RADAR-001',
      name: 'Radar System Specification',
      type: 'specification',
      description: 'Technical specification for XM-30 radar system',
      status: 'approved',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      url: '/artifacts/radar-spec.pdf',
      components: ['COMP-RADAR-001'],
      requirements: ['REQ-SENSOR-003']
    },
    {
      id: 'ART-GPS-001',
      name: 'GPS System Specification',
      type: 'specification',
      description: 'Technical specification for XM-30 GPS system',
      status: 'approved',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      url: '/artifacts/gps-spec.pdf',
      components: ['COMP-GPS-001'],
      requirements: ['REQ-SENSOR-004']
    },
    {
      id: 'ART-IMU-001',
      name: 'IMU System Specification',
      type: 'specification',
      description: 'Technical specification for XM-30 IMU system',
      status: 'approved',
      created: '2024-01-15T10:00:00Z',
      modified: '2024-01-20T14:30:00Z',
      url: '/artifacts/imu-spec.pdf',
      components: ['COMP-IMU-001'],
      requirements: ['REQ-SENSOR-005']
    }
  ],
  vModelStages: [
    {
      id: 'stage-1',
      name: 'System Requirements',
      description: 'Define system requirements for XM-30 sensor integration',
      status: 'completed',
      artifacts: ['ART-LIDAR-001', 'ART-CAMERA-001', 'ART-RADAR-001', 'ART-GPS-001', 'ART-IMU-001'],
      requirements: ['REQ-SENSOR-001', 'REQ-SENSOR-002', 'REQ-SENSOR-003', 'REQ-SENSOR-004', 'REQ-SENSOR-005']
    },
    {
      id: 'stage-2',
      name: 'System Design',
      description: 'Design sensor integration architecture and interfaces',
      status: 'in-progress',
      artifacts: [],
      requirements: []
    },
    {
      id: 'stage-3',
      name: 'System Integration',
      description: 'Integrate sensor systems and perform initial testing',
      status: 'not-started',
      artifacts: [],
      requirements: []
    },
    {
      id: 'stage-4',
      name: 'System Verification',
      description: 'Verify sensor system performance and validate requirements',
      status: 'not-started',
      artifacts: [],
      requirements: []
    },
    {
      id: 'stage-5',
      name: 'System Validation',
      description: 'Validate complete sensor suite in operational environment',
      status: 'not-started',
      artifacts: [],
      requirements: []
    }
  ]
}

// Mock test results for XM-30 sensor tests
export const mockTestResults: TestResult[] = [
  {
    id: 'RESULT-LIDAR-001',
    testCaseId: 'TEST-LIDAR-001',
    status: 'in-progress',
    timestamp: '2024-01-20T10:00:00Z',
    duration: 1800,
    details: 'Lidar system showing 95% range accuracy within 50m, 360-degree coverage confirmed',
    artifacts: ['ART-LIDAR-TEST-001'],
    metrics: {
      rangeAccuracy: '95%',
      angularResolution: '0.1°',
      coverage: '360°',
      maxRange: '100m'
    }
  },
  {
    id: 'RESULT-CAMERA-001',
    testCaseId: 'TEST-CAMERA-001',
    status: 'in-progress',
    timestamp: '2024-01-20T11:00:00Z',
    duration: 2400,
    details: 'EO/IR camera suite achieving 4K resolution, thermal imaging operational',
    artifacts: ['ART-CAMERA-TEST-001'],
    metrics: {
      resolution: '4K',
      frameRate: '60fps',
      thermalRange: '-40°C to +85°C',
      detectionRange: '2km'
    }
  },
  {
    id: 'RESULT-RADAR-001',
    testCaseId: 'TEST-RADAR-001',
    status: 'in-progress',
    timestamp: '2024-01-20T12:00:00Z',
    duration: 3000,
    details: 'Radar system detecting targets at 5km range, tracking accuracy within 0.5°',
    artifacts: ['ART-RADAR-TEST-001'],
    metrics: {
      detectionRange: '5km',
      trackingAccuracy: '0.5°',
      classificationAccuracy: '90%',
      updateRate: '10Hz'
    }
  },
  {
    id: 'RESULT-GPS-001',
    testCaseId: 'TEST-GPS-001',
    status: 'in-progress',
    timestamp: '2024-01-20T13:00:00Z',
    duration: 1200,
    details: 'GPS system providing 1m accuracy, anti-jamming capabilities verified',
    artifacts: ['ART-GPS-TEST-001'],
    metrics: {
      accuracy: '1m',
      updateRate: '10Hz',
      antiJamming: 'verified',
      satelliteCount: '12'
    }
  },
  {
    id: 'RESULT-IMU-001',
    testCaseId: 'TEST-IMU-001',
    status: 'in-progress',
    timestamp: '2024-01-20T14:00:00Z',
    duration: 900,
    details: 'IMU system providing accurate orientation data, motion tracking operational',
    artifacts: ['ART-IMU-TEST-001'],
    metrics: {
      orientationAccuracy: '0.1°',
      motionAccuracy: '0.01m/s²',
      updateRate: '100Hz',
      driftRate: '0.01°/hr'
    }
  }
]

// Export a single project array for the dashboard
export const mockProjects: Project[] = [mockProject] 