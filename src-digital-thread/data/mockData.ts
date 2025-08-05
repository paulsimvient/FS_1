import { Project, VModelStage, Requirement, Component, TestCase, Artifact, TestResult } from '../types/mbse'

// Digital Thread Project Data
export const mockProject: Project = {
  id: 'digital-thread-project',
  name: 'Digital Thread Project',
  description: 'Next-generation combat vehicle with MOSA architecture, STANAG protection, and advanced sensor fusion',
  status: 'active',
  startDate: '2023-01-15',
  stakeholders: [
    'Army Futures Command',
    'Program Executive Office Ground Combat Systems',
    'Army Test and Evaluation Command',
    'Defense Advanced Research Projects Agency',
    'Joint Program Executive Office for Chemical, Biological, Radiological and Nuclear Defense'
  ],
  requirements: [
    {
      id: 'REQ-0001',
      title: 'Transport 9 infantry soldiers with full gear',
      description: 'Vehicle shall accommodate 9 dismounted infantry soldiers with full combat load including weapons, ammunition, and mission equipment',
      type: 'functional',
      priority: 'critical',
      status: 'approved',
      source: 'Army Futures Command - JCIDS CDD',
      owner: 'AFC Capability Development Directorate',
      created: '2023-01-15T10:00:00Z',
      modified: '2023-03-20T14:30:00Z',
      traceability: {
        parent: [],
        children: ['SYS-0001', 'SYS-0002'],
        components: ['COMP-001', 'COMP-002'],
        tests: ['TEST-001', 'TEST-005']
      },
      tags: ['mobility', 'capacity', 'infantry']
    },
    {
      id: 'REQ-0002',
      title: 'STANAG Level 4 protection against kinetic threats',
      description: 'Vehicle shall provide STANAG 4569 Level 4 protection against kinetic threats including 14.5mm AP rounds at 200m',
      type: 'functional',
      priority: 'critical',
      status: 'approved',
      source: 'Army Futures Command - JCIDS CDD',
      owner: 'AFC Protection Directorate',
      created: '2023-01-15T10:00:00Z',
      modified: '2023-02-15T16:45:00Z',
      traceability: {
        parent: [],
        children: ['SYS-0003', 'SYS-0004'],
        components: ['COMP-003', 'COMP-004'],
        tests: ['TEST-002', 'TEST-006']
      },
      tags: ['protection', 'ballistic', 'stanag']
    },
    {
      id: 'REQ-0003',
      title: 'Modular Open Systems Architecture compliance',
      description: 'Vehicle shall implement MOSA principles with open interfaces, modular components, and vendor-agnostic integration',
      type: 'non-functional',
      priority: 'high',
      status: 'under-review',
      source: 'DoD Acquisition Policy',
      owner: 'PEO GCS Systems Engineering',
      created: '2023-01-20T09:00:00Z',
      modified: '2023-04-01T11:20:00Z',
      traceability: {
        parent: [],
        children: ['SYS-0005', 'SYS-0006'],
        components: ['COMP-005', 'COMP-006'],
        tests: ['TEST-003', 'TEST-007']
      },
      tags: ['mosa', 'architecture', 'open-systems']
    },
    {
      id: 'REQ-0004',
      title: 'Advanced sensor fusion and situational awareness',
      description: 'Integrated sensor suite with fusion algorithms for 360-degree situational awareness in day/night conditions',
      type: 'functional',
      priority: 'high',
      status: 'approved',
      source: 'Army Futures Command - JCIDS CDD',
      owner: 'AFC Sensors Directorate',
      created: '2023-01-25T13:00:00Z',
      modified: '2023-03-10T15:30:00Z',
      traceability: {
        parent: [],
        children: ['SYS-0007', 'SYS-0008'],
        components: ['COMP-007', 'COMP-008'],
        tests: ['TEST-004', 'TEST-008']
      },
      tags: ['sensors', 'fusion', 'situational-awareness']
    },
    {
      id: 'REQ-0005',
      title: 'Arctic and desert mobility performance',
      description: 'Vehicle shall maintain mobility performance in extreme temperature ranges from -40°C to +60°C',
      type: 'functional',
      priority: 'high',
      status: 'approved',
      source: 'Army Futures Command - JCIDS CDD',
      owner: 'AFC Mobility Directorate',
      created: '2023-02-01T08:00:00Z',
      modified: '2023-03-25T12:15:00Z',
      traceability: {
        parent: [],
        children: ['SYS-0009', 'SYS-0010'],
        components: ['COMP-009', 'COMP-010'],
        tests: ['TEST-009', 'TEST-010']
      },
      tags: ['mobility', 'environmental', 'extreme-conditions']
    }
  ],
  components: [
    {
      id: 'COMP-001',
      name: 'XM30_Hull_Assembly',
      type: 'structural',
      description: 'Primary hull structure with STANAG Level 4 ballistic protection',
      status: 'development',
      requirements: ['REQ-0002'],
      artifacts: ['ART-001', 'ART-002'],
      children: ['COMP-001A', 'COMP-001B'],
      parent: null
    },
    {
      id: 'COMP-002',
      name: 'XM30_Power_Subsystem',
      type: 'system',
      description: 'Hybrid-electric power system with MOSA-compliant interfaces',
      status: 'testing',
      requirements: ['REQ-0003', 'REQ-0005'],
      artifacts: ['ART-003', 'ART-004'],
      children: ['COMP-002A', 'COMP-002B'],
      parent: null
    },
    {
      id: 'COMP-003',
      name: 'XM30_Fire_Control_System',
      type: 'system',
      description: 'Advanced fire control with sensor fusion and AI-assisted targeting',
      status: 'development',
      requirements: ['REQ-0004'],
      artifacts: ['ART-005', 'ART-006'],
      children: ['COMP-003A', 'COMP-003B'],
      parent: null
    },
    {
      id: 'COMP-004',
      name: 'XM30_Sensor_Suite',
      type: 'system',
      description: 'Multi-spectral sensor array with fusion algorithms',
      status: 'testing',
      requirements: ['REQ-0004'],
      artifacts: ['ART-007', 'ART-008'],
      children: ['COMP-004A', 'COMP-004B'],
      parent: null
    },
    {
      id: 'COMP-005',
      name: 'XM30_Communications_System',
      type: 'system',
      description: 'MOSA-compliant communications with Blue Force Tracker integration',
      status: 'design',
      requirements: ['REQ-0003'],
      artifacts: ['ART-009'],
      children: [],
      parent: null
    }
  ],
  testCases: [
    {
      id: 'TEST-001',
      name: 'STANAG 4569 Level 4 Ballistic Protection Test',
      description: 'Ballistic impact testing against 14.5mm AP rounds at 200m distance',
      type: 'system',
      status: 'verified',
      requirements: ['REQ-0002'],
      components: ['COMP-001'],
      artifacts: ['ART-010', 'ART-011'],
      results: [
        {
          id: 'RES-001',
          testCaseId: 'TEST-001',
          status: 'passed',
          timestamp: '2023-06-15T10:00:00Z',
          duration: 3600000, // 1 hour
          details: 'All ballistic tests passed. Hull integrity maintained under STANAG Level 4 threats.',
          artifacts: ['ART-012', 'ART-013']
        }
      ]
    },
    {
      id: 'TEST-002',
      name: 'Sensor Fusion Integration Test',
      description: 'Multi-sensor fusion testing in urban combat scenario with jammed communications',
      type: 'integration',
      status: 'partial-verification',
      requirements: ['REQ-0004'],
      components: ['COMP-003', 'COMP-004'],
      artifacts: ['ART-014', 'ART-015'],
      results: [
        {
          id: 'RES-002',
          testCaseId: 'TEST-002',
          status: 'passed-with-degradation',
          timestamp: '2023-07-20T14:00:00Z',
          duration: 7200000, // 2 hours
          details: 'Sensor fusion operational with 15% degradation under heavy jamming conditions.',
          artifacts: ['ART-016', 'ART-017']
        }
      ]
    },
    {
      id: 'TEST-003',
      name: 'MOSA Interface Compliance Test',
      description: 'Verification of open systems architecture compliance and vendor interoperability',
      type: 'system',
      status: 'ready',
      requirements: ['REQ-0003'],
      components: ['COMP-002', 'COMP-005'],
      artifacts: ['ART-018'],
      results: []
    },
    {
      id: 'TEST-004',
      name: 'Arctic Mobility Field Test',
      description: 'Live field testing in Arctic conditions at -40°C',
      type: 'operational',
      status: 'validated',
      requirements: ['REQ-0005'],
      components: ['COMP-001', 'COMP-002'],
      artifacts: ['ART-019', 'ART-020'],
      results: [
        {
          id: 'RES-003',
          testCaseId: 'TEST-004',
          status: 'passed',
          timestamp: '2023-08-10T08:00:00Z',
          duration: 86400000, // 24 hours
          details: 'Vehicle successfully operated in Arctic conditions. All mobility thresholds met.',
          artifacts: ['ART-021', 'ART-022']
        }
      ]
    },
    {
      id: 'TEST-005',
      name: 'Infantry Capacity and Egress Test',
      description: 'Testing of 9-soldier capacity with full gear and rapid egress capability',
      type: 'system',
      status: 'verified',
      requirements: ['REQ-0001'],
      components: ['COMP-001'],
      artifacts: ['ART-023'],
      results: [
        {
          id: 'RES-004',
          testCaseId: 'TEST-005',
          status: 'passed',
          timestamp: '2023-05-30T12:00:00Z',
          duration: 1800000, // 30 minutes
          details: 'All 9 soldiers accommodated with full combat load. Egress time under 30 seconds.',
          artifacts: ['ART-024']
        }
      ]
    }
  ],
  vModelStages: [
    {
      id: 'stakeholder-needs',
      name: 'Stakeholder Needs & Capability Requirements',
      description: 'JCIDS CDD / CONOPS document development and approval',
      phase: 'decomposition',
      position: { x: 100, y: 50 },
      status: 'completed',
      progress: 100,
      requirements: ['REQ-0001', 'REQ-0002', 'REQ-0004', 'REQ-0005'],
      artifacts: [
        {
          id: 'ART-001',
          name: 'XM30 JCIDS Capability Development Document',
          type: 'document',
          url: '/artifacts/xm30-cdd.pdf',
          description: 'Joint Capabilities Integration and Development System CDD for XM30',
          created: '2023-01-15T10:00:00Z',
          modified: '2023-03-20T14:30:00Z',
          size: 5242880, // 5MB
          format: 'PDF',
          metadata: {
            author: 'Army Futures Command',
            version: '1.0',
            classification: 'FOUO',
            documentType: 'JCIDS CDD'
          }
        },
        {
          id: 'ART-002',
          name: 'XM30 Concept of Operations',
          type: 'document',
          url: '/artifacts/xm30-conops.pdf',
          description: 'Concept of Operations for XM30 combat vehicle',
          created: '2023-01-20T09:00:00Z',
          modified: '2023-02-15T16:45:00Z',
          size: 3145728, // 3MB
          format: 'PDF',
          metadata: {
            author: 'Army Futures Command',
            version: '1.0',
            classification: 'FOUO',
            documentType: 'CONOPS'
          }
        }
      ],
      dependencies: [],
      color: '#3b82f6'
    },
    {
      id: 'system-requirements',
      name: 'System Requirements',
      description: 'IBM DOORS Next / Jama requirements management',
      phase: 'decomposition',
      position: { x: 100, y: 150 },
      status: 'completed',
      progress: 100,
      requirements: ['SYS-0001', 'SYS-0002', 'SYS-0003', 'SYS-0004', 'SYS-0005'],
      artifacts: [
        {
          id: 'ART-003',
          name: 'XM30 System Requirements Specification',
          type: 'document',
          url: '/artifacts/xm30-srs.pdf',
          description: 'Detailed system requirements specification in DOORS Next',
          created: '2023-02-01T08:00:00Z',
          modified: '2023-03-25T12:15:00Z',
          size: 6291456, // 6MB
          format: 'PDF',
          metadata: {
            author: 'PEO GCS Systems Engineering',
            version: '2.1',
            classification: 'FOUO',
            tool: 'IBM DOORS Next'
          }
        }
      ],
      dependencies: ['stakeholder-needs'],
      color: '#3b82f6'
    },
    {
      id: 'architecture-modeling',
      name: 'Architecture Modeling (SysML)',
      description: 'Cameo Systems Modeler - BDDs, IBDs, Use Case Diagrams',
      phase: 'decomposition',
      position: { x: 100, y: 250 },
      status: 'in-progress',
      progress: 85,
      requirements: ['SYS-0006', 'SYS-0007', 'SYS-0008'],
      artifacts: [
        {
          id: 'ART-004',
          name: 'XM30 System Architecture Model',
          type: 'sysml',
          url: '/artifacts/xm30-architecture.sysml',
          description: 'SysML Block Definition Diagram for XM30 system architecture',
          created: '2023-02-15T11:00:00Z',
          modified: '2023-04-01T15:30:00Z',
          size: 2097152, // 2MB
          format: 'SysML',
          metadata: {
            author: 'PEO GCS Systems Engineering',
            version: '1.3',
            classification: 'FOUO',
            tool: 'Cameo Systems Modeler',
            diagramType: 'BDD'
          }
        },
        {
          id: 'ART-005',
          name: 'XM30 Interface Definition',
          type: 'sysml',
          url: '/artifacts/xm30-interfaces.sysml',
          description: 'Internal Block Diagram showing MOSA interfaces',
          created: '2023-03-01T13:00:00Z',
          modified: '2023-04-05T10:20:00Z',
          size: 1572864, // 1.5MB
          format: 'SysML',
          metadata: {
            author: 'PEO GCS Systems Engineering',
            version: '1.2',
            classification: 'FOUO',
            tool: 'Cameo Systems Modeler',
            diagramType: 'IBD'
          }
        }
      ],
      dependencies: ['system-requirements'],
      color: '#f59e0b'
    },
    {
      id: 'detailed-design',
      name: 'Detailed Design',
      description: 'CAD + SysML + USD detailed component specifications',
      phase: 'decomposition',
      position: { x: 100, y: 350 },
      status: 'in-progress',
      progress: 70,
      requirements: ['SYS-0009', 'SYS-0010'],
      artifacts: [
        {
          id: 'ART-006',
          name: 'XM30_FireControlSystem.usd',
          type: 'usd',
          url: '/artifacts/xm30-firecontrol.usd',
          description: 'USD model of fire control system with SOSA interfaces',
          created: '2023-03-15T09:00:00Z',
          modified: '2023-04-10T14:45:00Z',
          size: 10485760, // 10MB
          format: 'USD',
          metadata: {
            author: 'PEO GCS Design Team',
            version: '1.0',
            classification: 'FOUO',
            tool: 'Omniverse',
            weight: '150kg',
            powerDraw: '400W',
            interfaceStandard: 'SOSA 1.0'
          }
        },
        {
          id: 'ART-007',
          name: 'XM30_Hull_Assembly.cad',
          type: 'diagram',
          url: '/artifacts/xm30-hull.cad',
          description: 'CAD model of hull assembly with ballistic protection',
          created: '2023-03-20T10:00:00Z',
          modified: '2023-04-15T11:30:00Z',
          size: 20971520, // 20MB
          format: 'CAD',
          metadata: {
            author: 'PEO GCS Design Team',
            version: '1.1',
            classification: 'FOUO',
            tool: 'CATIA',
            material: 'STANAG Level 4 Armor'
          }
        }
      ],
      dependencies: ['architecture-modeling'],
      color: '#f59e0b'
    },
    {
      id: 'unit-test',
      name: 'Unit Test',
      description: 'Component-level testing and validation',
      phase: 'integration',
      position: { x: 300, y: 350 },
      status: 'in-progress',
      progress: 80,
      requirements: ['TEST-001', 'TEST-003'],
      artifacts: [
        {
          id: 'ART-008',
          name: 'XM30 Unit Test Suite',
          type: 'test',
          url: '/artifacts/xm30-unit-tests.js',
          description: 'Automated unit test suite for XM30 components',
          created: '2023-04-01T08:00:00Z',
          modified: '2023-04-20T16:00:00Z',
          size: 524288, // 512KB
          format: 'JavaScript',
          metadata: {
            author: 'PEO GCS Test Team',
            version: '1.0',
            classification: 'FOUO',
            framework: 'Jest',
            coverage: '92%'
          }
        }
      ],
      dependencies: ['detailed-design'],
      color: '#10b981'
    },
    {
      id: 'integration-test',
      name: 'Integration Test',
      description: 'Sensor fusion and system integration testing',
      phase: 'integration',
      position: { x: 300, y: 250 },
      status: 'in-progress',
      progress: 60,
      requirements: ['TEST-002', 'TEST-004'],
      artifacts: [
        {
          id: 'ART-009',
          name: 'Sensor Fusion Test Results',
          type: 'test',
          url: '/artifacts/sensor-fusion-test.mp4',
          description: 'Video of sensor fusion testing in urban environment',
          created: '2023-04-15T12:00:00Z',
          modified: '2023-04-20T17:30:00Z',
          size: 52428800, // 50MB
          format: 'MP4',
          metadata: {
            author: 'ATEC Test Team',
            version: '1.0',
            classification: 'FOUO',
            scenario: 'Urban Combat with Jammed Comms',
            tools: ['Omniverse', 'VBS4', 'MATLAB Simulink']
          }
        }
      ],
      dependencies: ['unit-test', 'architecture-modeling'],
      color: '#10b981'
    },
    {
      id: 'system-verification',
      name: 'System Verification',
      description: 'Mission scenario testing using GOSIM framework',
      phase: 'integration',
      position: { x: 300, y: 150 },
      status: 'not-started',
      progress: 0,
      requirements: ['TEST-006', 'TEST-007'],
      artifacts: [],
      dependencies: ['integration-test', 'system-requirements'],
      color: '#6b7280'
    },
    {
      id: 'operational-validation',
      name: 'Operational Validation',
      description: 'Live field testing at Yuma and Aberdeen Proving Grounds',
      phase: 'integration',
      position: { x: 300, y: 50 },
      status: 'not-started',
      progress: 0,
      requirements: ['TEST-008', 'TEST-009'],
      artifacts: [],
      dependencies: ['system-verification', 'stakeholder-needs'],
      color: '#6b7280'
    }
  ]
} 