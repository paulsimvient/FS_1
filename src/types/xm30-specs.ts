// XM30 Ground Vehicle Specifications & Requirements
// Digital Thread - Specification Framework

export interface XM30Specification {
  id: string
  category: XM30Category
  name: string
  description: string
  requirements: XM30Requirement[]
  testImplications: TestImplication[]
  complianceStandards: ComplianceStandard[]
  validationCriteria: ValidationCriteria[]
}

export type XM30Category = 
  | 'mosa-compliance'
  | 'protection-survivability'
  | 'lethality'
  | 'c4isr-situational-awareness'
  | 'mobility-vehicle-dynamics'
  | 'power-energy-management'
  | 'crew-human-systems'
  | 'software-safety'
  | 'modularity-lifecycle'

export interface XM30Requirement {
  id: string
  name: string
  description: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  parameters: RequirementParameter[]
  dependencies: string[] // IDs of other requirements
}

export interface RequirementParameter {
  name: string
  value: number | string | boolean
  unit?: string
  range?: { min: number; max: number }
  tolerance?: number
  measurementMethod?: string
}

export interface TestImplication {
  id: string
  name: string
  description: string
  testType: 'simulation' | 'validation' | 'verification' | 'integration'
  tools: string[]
  scenarios: string[]
  successCriteria: string[]
}

export interface ComplianceStandard {
  name: string
  version: string
  description: string
  requirements: string[]
  validationMethods: string[]
}

export interface ValidationCriteria {
  id: string
  name: string
  description: string
  metrics: ValidationMetric[]
  thresholds: ValidationThreshold[]
  testProcedures: TestProcedure[]
}

export interface ValidationMetric {
  name: string
  unit: string
  target: number
  acceptable: { min: number; max: number }
  critical: { min: number; max: number }
}

export interface ValidationThreshold {
  condition: string
  value: number
  operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte'
  severity: 'warning' | 'error' | 'critical'
}

export interface TestProcedure {
  id: string
  name: string
  steps: TestStep[]
  expectedResults: string[]
  passCriteria: string[]
}

export interface TestStep {
  stepNumber: number
  action: string
  parameters: Record<string, any>
  expectedOutcome: string
  timeout?: number
}

// MOSA Compliance Specifications
export const MOSACompliance: XM30Specification = {
  id: 'mosa-compliance',
  category: 'mosa-compliance',
  name: 'Modular Open Systems Approach (MOSA) Compliance',
  description: 'Architecture must support interchangeable subsystems and standardized interfaces',
  requirements: [
    {
      id: 'cmoss-compliance',
      name: 'CMOSS (C5ISR/EW Modular Open Suite of Standards)',
      description: 'Compliance with CMOSS standards for C5ISR/EW systems',
      priority: 'critical',
      parameters: [
        { name: 'interfaceStandards', value: 'CMOSS-compliant', unit: 'standard' },
        { name: 'modularityLevel', value: 95, unit: '%', range: { min: 90, max: 100 } },
        { name: 'interchangeabilityScore', value: 90, unit: '%', range: { min: 85, max: 100 } }
      ],
      dependencies: []
    },
    {
      id: 'victory-compliance',
      name: 'VICTORY (Vehicle Integration for C4ISR/EW Interoperability)',
      description: 'Vehicle integration standards for C4ISR/EW systems',
      priority: 'critical',
      parameters: [
        { name: 'dataBusCompliance', value: 'VICTORY-compliant', unit: 'standard' },
        { name: 'interoperabilityScore', value: 92, unit: '%', range: { min: 88, max: 100 } },
        { name: 'integrationEfficiency', value: 88, unit: '%', range: { min: 85, max: 95 } }
      ],
      dependencies: ['cmoss-compliance']
    },
    {
      id: 'sosa-compliance',
      name: 'SOSA (Sensor Open Systems Architecture)',
      description: 'Sensor open systems architecture compliance',
      priority: 'high',
      parameters: [
        { name: 'sensorInterfaceCompliance', value: 'SOSA-compliant', unit: 'standard' },
        { name: 'sensorModularity', value: 90, unit: '%', range: { min: 85, max: 100 } },
        { name: 'plugAndPlayCapability', value: 85, unit: '%', range: { min: 80, max: 95 } }
      ],
      dependencies: ['cmoss-compliance', 'victory-compliance']
    }
  ],
  testImplications: [
    {
      id: 'interface-testing',
      name: 'Interface Compatibility Testing',
      description: 'Test modular interface compatibility and data exchange',
      testType: 'integration',
      tools: ['Omniverse', 'Custom Interface Simulator', 'VICTORY Test Suite'],
      scenarios: ['Sensor Integration', 'Subsystem Replacement', 'Data Bus Testing'],
      successCriteria: ['All interfaces functional', 'Data integrity maintained', 'No performance degradation']
    },
    {
      id: 'modularity-validation',
      name: 'Modularity Validation',
      description: 'Validate hot-swappable component functionality',
      testType: 'validation',
      tools: ['USD Component Library', 'Modular Test Framework'],
      scenarios: ['Component Replacement', 'System Reconfiguration', 'Backward Compatibility'],
      successCriteria: ['Zero downtime during replacement', 'Full functionality restored', 'No data loss']
    }
  ],
  complianceStandards: [
    {
      name: 'CMOSS',
      version: '2.0',
      description: 'C5ISR/EW Modular Open Suite of Standards',
      requirements: ['Interface standardization', 'Modular architecture', 'Interoperability'],
      validationMethods: ['Interface testing', 'Modularity validation', 'Interoperability testing']
    },
    {
      name: 'VICTORY',
      version: '3.0',
      description: 'Vehicle Integration for C4ISR/EW Interoperability',
      requirements: ['Data bus compliance', 'System integration', 'Interoperability'],
      validationMethods: ['Data bus testing', 'Integration validation', 'Interoperability testing']
    },
    {
      name: 'SOSA',
      version: '1.0',
      description: 'Sensor Open Systems Architecture',
      requirements: ['Sensor interface standards', 'Modular sensors', 'Plug-and-play capability'],
      validationMethods: ['Sensor interface testing', 'Modularity validation', 'Plug-and-play testing']
    }
  ],
  validationCriteria: [
    {
      id: 'interface-compliance',
      name: 'Interface Compliance Validation',
      description: 'Validate all interfaces meet MOSA standards',
      metrics: [
        { name: 'interfaceCompliance', unit: '%', target: 100, acceptable: { min: 95, max: 100 }, critical: { min: 90, max: 100 } },
        { name: 'dataIntegrity', unit: '%', target: 100, acceptable: { min: 99.9, max: 100 }, critical: { min: 99.5, max: 100 } },
        { name: 'interoperabilityScore', unit: '%', target: 95, acceptable: { min: 90, max: 100 }, critical: { min: 85, max: 100 } }
      ],
      thresholds: [
        { condition: 'interfaceCompliance < 90', value: 90, operator: 'lt', severity: 'critical' },
        { condition: 'dataIntegrity < 99.5', value: 99.5, operator: 'lt', severity: 'critical' },
        { condition: 'interoperabilityScore < 85', value: 85, operator: 'lt', severity: 'critical' }
      ],
      testProcedures: [
        {
          id: 'interface-test-procedure',
          name: 'Interface Compliance Test',
          steps: [
            { stepNumber: 1, action: 'Initialize all interfaces', parameters: {}, expectedOutcome: 'All interfaces operational' },
            { stepNumber: 2, action: 'Test data exchange', parameters: { dataSize: '1MB', frequency: '1Hz' }, expectedOutcome: 'Data integrity maintained' },
            { stepNumber: 3, action: 'Validate modular replacement', parameters: { componentType: 'sensor' }, expectedOutcome: 'System remains functional' }
          ],
          expectedResults: ['100% interface compliance', 'Zero data corruption', 'Seamless component replacement'],
          passCriteria: ['All interfaces functional', 'Data integrity > 99.5%', 'Modular replacement successful']
        }
      ]
    }
  ]
}

// Protection and Survivability Specifications
export const ProtectionSurvivability: XM30Specification = {
  id: 'protection-survivability',
  category: 'protection-survivability',
  name: 'Protection and Survivability',
  description: 'STANAG 4569 Level 4 or higher protection with active protection systems',
  requirements: [
    {
      id: 'stanag-4569-level4',
      name: 'STANAG 4569 Level 4 Protection',
      description: 'Protection against 14.5mm armor-piercing rounds and mine/IED resistance',
      priority: 'critical',
      parameters: [
        { name: 'ballisticProtection', value: '14.5mm AP', unit: 'caliber' },
        { name: 'mineResistance', value: '10kg TNT', unit: 'explosive equivalent' },
        { name: 'IEDResistance', value: '15kg TNT', unit: 'explosive equivalent' },
        { name: 'protectionLevel', value: 4, unit: 'STANAG level', range: { min: 4, max: 6 } }
      ],
      dependencies: []
    },
    {
      id: 'active-protection-system',
      name: 'Active Protection System (APS)',
      description: 'Detect and intercept threats like RPGs',
      priority: 'critical',
      parameters: [
        { name: 'detectionRange', value: 1000, unit: 'meters', range: { min: 800, max: 1500 } },
        { name: 'interceptionProbability', value: 95, unit: '%', range: { min: 90, max: 99 } },
        { name: 'responseTime', value: 0.1, unit: 'seconds', range: { min: 0.05, max: 0.2 } },
        { name: 'threatTypes', value: 'RPG, ATGM, Kinetic', unit: 'threat types' }
      ],
      dependencies: ['stanag-4569-level4']
    },
    {
      id: 'nbc-protection',
      name: 'NBC Protection',
      description: 'Nuclear, Biological, Chemical protection systems',
      priority: 'high',
      parameters: [
        { name: 'nbcFilterEfficiency', value: 99.9, unit: '%', range: { min: 99.5, max: 99.99 } },
        { name: 'overpressure', value: 200, unit: 'Pa', range: { min: 150, max: 300 } },
        { name: 'decontaminationCapability', value: true, unit: 'boolean' }
      ],
      dependencies: ['stanag-4569-level4']
    }
  ],
  testImplications: [
    {
      id: 'ballistic-testing',
      name: 'Ballistic Impact Testing',
      description: 'Simulate kinetic hits and validate armor protection',
      testType: 'simulation',
      tools: ['Ansys', 'LS-DYNA', 'Custom Ballistic Simulator'],
      scenarios: ['14.5mm AP impact', 'Multiple hit scenarios', 'Critical area targeting'],
      successCriteria: ['No penetration', 'Structural integrity maintained', 'Crew protection verified']
    },
    {
      id: 'blast-testing',
      name: 'Blast Propagation Testing',
      description: 'Simulate mine and IED blast effects',
      testType: 'simulation',
      tools: ['Ansys', 'AUTODYN', 'Custom Blast Simulator'],
      scenarios: ['Underbelly blast', 'Side blast', 'Multiple blast events'],
      successCriteria: ['Crew compartment intact', 'No critical damage', 'Egress routes clear']
    },
    {
      id: 'aps-testing',
      name: 'Active Protection System Testing',
      description: 'Validate APS detection and interception capabilities',
      testType: 'validation',
      tools: ['Custom APS Simulator', 'Threat Trajectory Generator'],
      scenarios: ['RPG interception', 'Multiple threat scenarios', 'Jamming conditions'],
      successCriteria: ['95% interception rate', 'Response time < 100ms', 'No false positives']
    }
  ],
  complianceStandards: [
    {
      name: 'STANAG 4569',
      version: 'Edition 2',
      description: 'Protection levels for occupants of logistic and light armoured vehicles',
      requirements: ['Ballistic protection', 'Mine protection', 'Blast protection'],
      validationMethods: ['Live fire testing', 'Blast testing', 'Computer simulation']
    }
  ],
  validationCriteria: [
    {
      id: 'protection-validation',
      name: 'Protection System Validation',
      description: 'Validate all protection systems meet requirements',
      metrics: [
        { name: 'ballisticProtection', unit: 'caliber', target: 14.5, acceptable: { min: 14.5, max: 20 }, critical: { min: 12.7, max: 25 } },
        { name: 'blastResistance', unit: 'kg TNT', target: 15, acceptable: { min: 10, max: 20 }, critical: { min: 8, max: 25 } },
        { name: 'apsInterceptionRate', unit: '%', target: 95, acceptable: { min: 90, max: 99 }, critical: { min: 85, max: 100 } }
      ],
      thresholds: [
        { condition: 'ballisticProtection < 12.7', value: 12.7, operator: 'lt', severity: 'critical' },
        { condition: 'blastResistance < 8', value: 8, operator: 'lt', severity: 'critical' },
        { condition: 'apsInterceptionRate < 85', value: 85, operator: 'lt', severity: 'critical' }
      ],
      testProcedures: [
        {
          id: 'ballistic-test-procedure',
          name: 'Ballistic Protection Test',
          steps: [
            { stepNumber: 1, action: 'Setup ballistic test', parameters: { caliber: '14.5mm', velocity: '911m/s' }, expectedOutcome: 'Test environment ready' },
            { stepNumber: 2, action: 'Fire projectile', parameters: { angle: '0 degrees', distance: '100m' }, expectedOutcome: 'Projectile impacts target' },
            { stepNumber: 3, action: 'Analyze results', parameters: { criteria: 'penetration' }, expectedOutcome: 'No penetration detected' }
          ],
          expectedResults: ['No penetration', 'Structural integrity maintained', 'Crew compartment protected'],
          passCriteria: ['Zero penetration', 'No critical damage', 'Crew safety verified']
        }
      ]
    }
  ]
}

// Lethality Specifications
export const Lethality: XM30Specification = {
  id: 'lethality',
  category: 'lethality',
  name: 'Lethality',
  description: '30mm or 50mm autocannon with anti-tank missile integration and advanced fire control',
  requirements: [
    {
      id: 'autocannon-system',
      name: 'Autocannon System',
      description: '30mm or 50mm autocannon (XM813 or XM913)',
      priority: 'critical',
      parameters: [
        { name: 'caliber', value: 50, unit: 'mm', range: { min: 30, max: 50 } },
        { name: 'rateOfFire', value: 200, unit: 'rpm', range: { min: 150, max: 300 } },
        { name: 'effectiveRange', value: 4000, unit: 'meters', range: { min: 3000, max: 5000 } },
        { name: 'ammunitionCapacity', value: 200, unit: 'rounds', range: { min: 150, max: 300 } }
      ],
      dependencies: []
    },
    {
      id: 'anti-tank-missiles',
      name: 'Anti-Tank Missile Integration',
      description: 'Integration with TOW, Javelin, or similar systems',
      priority: 'high',
      parameters: [
        { name: 'missileTypes', value: 'TOW, Javelin', unit: 'missile types' },
        { name: 'missileRange', value: 4000, unit: 'meters', range: { min: 3000, max: 5000 } },
        { name: 'missileCapacity', value: 8, unit: 'missiles', range: { min: 6, max: 12 } },
        { name: 'reloadTime', value: 30, unit: 'seconds', range: { min: 20, max: 45 } }
      ],
      dependencies: ['autocannon-system']
    },
    {
      id: 'fire-control-system',
      name: 'Fire Control System (FCS)',
      description: 'Advanced fire control with hunter-killer capability',
      priority: 'critical',
      parameters: [
        { name: 'targetingAccuracy', value: 99, unit: '%', range: { min: 95, max: 99.9 } },
        { name: 'acquisitionTime', value: 2, unit: 'seconds', range: { min: 1, max: 5 } },
        { name: 'hunterKillerCapability', value: true, unit: 'boolean' },
        { name: 'multipleTargetTracking', value: 8, unit: 'targets', range: { min: 4, max: 12 } }
      ],
      dependencies: ['autocannon-system', 'anti-tank-missiles']
    }
  ],
  testImplications: [
    {
      id: 'gunnery-testing',
      name: 'Virtual Gunnery Testing',
      description: 'Simulate firing scenarios and validate accuracy',
      testType: 'simulation',
      tools: ['Custom Gunnery Simulator', 'Ballistic Calculator', 'Target Tracking System'],
      scenarios: ['Static target engagement', 'Moving target tracking', 'Multiple target engagement'],
      successCriteria: ['99% accuracy', 'Target acquisition < 2s', 'Zero friendly fire incidents']
    },
    {
      id: 'sensor-alignment',
      name: 'Sensor Alignment Validation',
      description: 'Validate thermal/optical sight alignment and accuracy',
      testType: 'validation',
      tools: ['Thermal Camera Simulator', 'Optical Alignment Tool'],
      scenarios: ['Day/night operations', 'Adverse weather', 'Target identification'],
      successCriteria: ['Perfect alignment', 'Clear target identification', 'No calibration drift']
    },
    {
      id: 'target-tracking',
      name: 'Target Tracking Validation',
      description: 'Validate fire control system target tracking capabilities',
      testType: 'validation',
      tools: ['Target Tracking Simulator', 'FCS Test Suite'],
      scenarios: ['High-speed targets', 'Low-flying aircraft', 'Ground targets'],
      successCriteria: ['Continuous tracking', 'Accurate range finding', 'Predictive targeting']
    }
  ],
  complianceStandards: [
    {
      name: 'MIL-STD-810G',
      version: 'G',
      description: 'Environmental Engineering Considerations and Laboratory Tests',
      requirements: ['Environmental testing', 'Durability validation', 'Performance verification'],
      validationMethods: ['Environmental chamber testing', 'Field testing', 'Computer simulation']
    }
  ],
  validationCriteria: [
    {
      id: 'lethality-validation',
      name: 'Lethality System Validation',
      description: 'Validate all lethality systems meet requirements',
      metrics: [
        { name: 'targetingAccuracy', unit: '%', target: 99, acceptable: { min: 95, max: 99.9 }, critical: { min: 90, max: 100 } },
        { name: 'acquisitionTime', unit: 'seconds', target: 2, acceptable: { min: 1, max: 5 }, critical: { min: 0.5, max: 8 } },
        { name: 'effectiveRange', unit: 'meters', target: 4000, acceptable: { min: 3000, max: 5000 }, critical: { min: 2500, max: 6000 } }
      ],
      thresholds: [
        { condition: 'targetingAccuracy < 90', value: 90, operator: 'lt', severity: 'critical' },
        { condition: 'acquisitionTime > 8', value: 8, operator: 'gt', severity: 'critical' },
        { condition: 'effectiveRange < 2500', value: 2500, operator: 'lt', severity: 'critical' }
      ],
      testProcedures: [
        {
          id: 'gunnery-test-procedure',
          name: 'Gunnery Accuracy Test',
          steps: [
            { stepNumber: 1, action: 'Setup target array', parameters: { targets: 10, distance: '3000m' }, expectedOutcome: 'Targets deployed' },
            { stepNumber: 2, action: 'Acquire targets', parameters: { mode: 'auto' }, expectedOutcome: 'All targets acquired' },
            { stepNumber: 3, action: 'Engage targets', parameters: { rounds: 20 }, expectedOutcome: 'Targets engaged' },
            { stepNumber: 4, action: 'Analyze results', parameters: { criteria: 'accuracy' }, expectedOutcome: 'Accuracy calculated' }
          ],
          expectedResults: ['99% accuracy achieved', 'All targets acquired < 2s', 'Zero misses'],
          passCriteria: ['Accuracy > 95%', 'Acquisition time < 5s', 'Zero friendly fire']
        }
      ]
    }
  ]
}

// Export all specifications
export const XM30Specifications: XM30Specification[] = [
  MOSACompliance,
  ProtectionSurvivability,
  Lethality
]

// Helper functions for specification management
export const getSpecificationByCategory = (category: XM30Category): XM30Specification | undefined => {
  return XM30Specifications.find(spec => spec.category === category)
}

export const getSpecificationById = (id: string): XM30Specification | undefined => {
  return XM30Specifications.find(spec => spec.id === id)
}

export const getAllCategories = (): XM30Category[] => {
  return XM30Specifications.map(spec => spec.category)
}

export const getRequirementsByPriority = (priority: 'critical' | 'high' | 'medium' | 'low'): XM30Requirement[] => {
  return XM30Specifications.flatMap(spec => 
    spec.requirements.filter(req => req.priority === priority)
  )
} 