import React, { useState, useRef, useMemo, useEffect } from 'react';
import ReactFlow, { MiniMap, Controls, Background } from 'reactflow';
import 'reactflow/dist/style.css';

import CesiumMap from '../components/CesiumMap';
import { useNavigate } from 'react-router-dom';

interface Technology {
  id: string;
  name: string;
  category: string;
  version?: string;
  description: string;
  selected: boolean;
}

interface MBSEProcess {
  id: string;
  name: string;
  description: string;
  stages: string[];
  selected: boolean;
}

interface PipelineStage {
  id: string;
  name: string;
  description: string;
  tools: string[];
  inputs: string[];
  outputs: string[];
  order: number;
}

// Add new interface for rich IO metadata
interface TemplateIO {
  id: string;
  name: string;
  type: string;
  description: string;
  unit?: string;
  category?: string;
  required: boolean;
  relatedStage?: string;
  options?: string[]; // For select/multiselect types in testConfig
}

// For testConfig parameters, allow options for select/multiselect
export type TestConfigParameter = {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select' | 'multiselect' | 'file';
  required: boolean;
  description?: string;
  options?: string[];
};

// Testing Location Interface
interface TestingLocation {
  id: string;
  name: string;
  location: string;
  description: string;
  specialties?: string[];
  coordinates?: { lat: number; lng: number };
}

export interface Template {
  id: string;
  title: string;
  description: string;
  useCase: string;
  technologies: Technology[];
  mbseProcess: MBSEProcess | null;
  simulationType?: { id: string; name: string; description: string; category: string } | null;
  selectedLocation?: TestingLocation | null;
  pipelineStages: PipelineStage[];
  inputs: TemplateIO[];
  outputs: TemplateIO[];
  simulationTools: TemplateIO[];
  createdAt: Date;
  updatedAt: Date;
  status?: 'draft' | 'active' | 'archived';
  category?: string;
  testConfig?: {
    environment: string;
    description: string;
    parameters: TestConfigParameter[];
  };
  testRoute?: string;
}

const defaultTechnologies: Technology[] = [
  // MBSE Tools
  { id: 'cameo', name: 'Cameo Systems Modeler', category: 'MBSE', description: 'SysML modeling and simulation', selected: false },
  { id: 'rhapsody', name: 'IBM Rhapsody', category: 'MBSE', description: 'Model-based systems engineering', selected: false },
  { id: 'capella', name: 'Capella (Arcadia)', category: 'MBSE', description: 'Open source SysML with Arcadia methodology', selected: false },
  { id: 'modelcenter', name: 'ModelCenter', category: 'MBSE', description: 'Integration and optimization platform', selected: false },
  { id: 'magicdraw', name: 'MagicDraw', category: 'MBSE', description: 'UML/SysML modeling tool', selected: false },
  { id: 'jama', name: 'Jama Connect', category: 'Requirements', description: 'Requirements management platform', selected: false },
  { id: 'doors', name: 'IBM DOORS', category: 'Requirements', description: 'Requirements management system', selected: false },
  
  // Simulation Tools
  { id: 'matlab', name: 'MATLAB/Simulink', category: 'Simulation', description: 'Mathematical computing and simulation', selected: false },
  { id: 'stk', name: 'STK (Systems Tool Kit)', category: 'Simulation', description: 'Space and defense analysis', selected: false },
  { id: 'afsim', name: 'AFSIM', category: 'Simulation', description: 'Air Force simulation framework', selected: false },
  { id: 'omniverse', name: 'NVIDIA Omniverse', category: 'Simulation', description: '3D simulation and digital twin platform', selected: false },
  { id: 'isaacsim', name: 'Isaac Sim', category: 'Simulation', description: 'Robotics simulation platform', selected: false },
  { id: 'ros2', name: 'ROS2', category: 'Simulation', description: 'Robot Operating System', selected: false },
  
  // Version Control
  { id: 'git', name: 'Git', category: 'Version Control', description: 'Distributed version control system', selected: false },
  { id: 'svn', name: 'SVN', category: 'Version Control', description: 'Subversion version control', selected: false },
  { id: 'gitlab', name: 'GitLab', category: 'Version Control', description: 'Git repository management', selected: false },
  
  // Integration Tools
  { id: 'jenkins', name: 'Jenkins', category: 'CI/CD', description: 'Continuous integration server', selected: false },
  { id: 'github-actions', name: 'GitHub Actions', category: 'CI/CD', description: 'Automated workflow platform', selected: false },
  // Containerization
  { id: 'docker', name: 'Docker', category: 'Containerization', description: 'Container platform', selected: false },
  { id: 'kubernetes', name: 'Kubernetes', category: 'Containerization', description: 'Container orchestration platform', selected: false },
];

const defaultMBSEProcesses: MBSEProcess[] = [
  {
    id: 'v-model',
    name: 'V-Model Development',
    description: 'Traditional V-model systems engineering approach',
    stages: ['Requirements Analysis', 'System Design', 'Component Design', 'Implementation', 'Component Testing', 'Integration Testing', 'System Testing', 'Acceptance Testing'],
    selected: false
  },
  {
    id: 'arcadia',
    name: 'Arcadia Methodology',
    description: 'Model-based systems engineering with Capella and Arcadia approach',
    stages: ['Operational Analysis', 'System Analysis', 'Logical Architecture', 'Physical Architecture', 'EPBS Architecture', 'Validation & Verification'],
    selected: false
  },
  {
    id: 'agile-mbse',
    name: 'Agile MBSE',
    description: 'Iterative MBSE with rapid feedback cycles',
    stages: ['Sprint Planning', 'Model Development', 'Simulation', 'Validation', 'Review', 'Retrospective'],
    selected: false
  },
  {
    id: 'spiral',
    name: 'Spiral Development',
    description: 'Risk-driven iterative development model',
    stages: ['Planning', 'Risk Analysis', 'Engineering', 'Evaluation'],
    selected: false
  },
  {
    id: 'waterfall',
    name: 'Waterfall MBSE',
    description: 'Sequential development approach',
    stages: ['Requirements', 'Design', 'Implementation', 'Verification', 'Maintenance'],
    selected: false
  }
];

const defaultPipelineStages: PipelineStage[] = [
  {
    id: 'requirements',
    name: 'Requirements Analysis',
    description: 'Define and analyze system requirements',
    tools: ['Jama Connect', 'IBM DOORS', 'Cameo'],
    inputs: ['Stakeholder needs', 'Operational requirements', 'Regulatory constraints'],
    outputs: ['Requirements specification', 'Traceability matrix'],
    order: 1
  },
  {
    id: 'architecture',
    name: 'System Architecture',
    description: 'Design system architecture and interfaces',
    tools: ['Cameo', 'IBM Rhapsody', 'ModelCenter'],
    inputs: ['Requirements specification', 'System constraints'],
    outputs: ['Architecture models', 'Interface specifications'],
    order: 2
  },
  {
    id: 'simulation',
    name: 'Simulation & Analysis',
    description: 'Perform system simulation and analysis',
    tools: ['MATLAB', 'STK', 'Omniverse', 'Isaac Sim'],
    inputs: ['Architecture models', 'Performance requirements'],
    outputs: ['Simulation results', 'Performance analysis'],
    order: 3
  },
  {
    id: 'validation',
    name: 'Validation & Verification',
    description: 'Validate system against requirements',
    tools: ['ModelCenter', 'Cameo', 'Test frameworks'],
    inputs: ['Simulation results', 'Requirements specification'],
    outputs: ['Validation reports', 'Compliance documentation'],
    order: 4
  },
  {
    id: 'deployment',
    name: 'Deployment & Integration',
    description: 'Deploy and integrate system components',
    tools: ['Docker', 'Jenkins', 'GitLab'],
    inputs: ['Validated components', 'Integration requirements'],
    outputs: ['Deployed system', 'Integration documentation'],
    order: 5
  }
];

export const existingTemplates: Template[] = [
  {
    id: 'template-1',
    title: 'Complex Defense System Design',
    description: 'Design of multi-subsystem defense platform (e.g., UAV, missile, radar network)',
    useCase: 'Design of multi-subsystem defense platform (e.g., UAV, missile, radar network)',
    technologies: defaultTechnologies.filter(t => ['cameo', 'rhapsody', 'modelcenter', 'stk', 'afsim', 'matlab', 'omniverse'].includes(t.id)),
    mbseProcess: defaultMBSEProcesses.find(p => p.id === 'v-model') || null,
    pipelineStages: defaultPipelineStages,
    inputs: [
      { id: 'input-1', name: 'Operational Requirements', type: 'Requirement', description: 'System must meet operational needs', required: true, category: 'Operational' },
      { id: 'input-2', name: 'Mission Profiles', type: 'Scenario', description: 'Different mission scenarios for system evaluation', required: true, category: 'Operational' },
      { id: 'input-3', name: 'Regulatory Constraints', type: 'Constraint', description: 'System must comply with regulatory standards', required: true, category: 'Regulatory' }
    ],
    outputs: [
      { id: 'output-1', name: 'Traceable Architecture', type: 'Model', description: 'System architecture with traceability to requirements', required: true, category: 'Design' },
      { id: 'output-2', name: 'Performance Reports', type: 'Report', description: 'System performance metrics and analysis', required: true, category: 'Analysis' },
      { id: 'output-3', name: 'Certification Artifacts', type: 'Document', description: 'System documentation for certification', required: true, category: 'Documentation' }
    ],
    simulationTools: [
      { id: 'sim-tool-1', name: 'AFSIM', type: 'Simulation Framework', description: 'Air Force simulation framework for aircraft performance', required: true, category: 'Simulation' },
      { id: 'sim-tool-2', name: 'STK', type: 'Simulation Tool', description: 'Space and defense analysis tool', required: true, category: 'Simulation' },
      { id: 'sim-tool-3', name: 'MATLAB', type: 'Simulation Software', description: 'Mathematical computing and simulation', required: true, category: 'Simulation' },
      { id: 'sim-tool-4', name: 'Simulink', type: 'Simulation Software', description: 'Model-based design for dynamic systems', required: true, category: 'Simulation' },
      { id: 'sim-tool-5', name: 'Omniverse', type: 'Simulation Platform', description: '3D simulation and digital twin platform', required: true, category: 'Simulation' }
    ],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    status: 'active',
    category: 'simulation'
  }
];

export const exampleTemplates: Template[] = [
  {
    id: 'xm30-lidar-test',
    title: 'XM-30 Lidar Sensor Integration Test',
    description: 'Comprehensive testing and validation of Lidar sensor integration for XM-30 combat vehicle',
    useCase: 'XM-30 Lidar sensor performance and integration validation',
    category: 'sensors',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
    technologies: [
      { id: 'omniverse', name: 'Omniverse', category: 'simulation', description: 'NVIDIA Omniverse platform', selected: false },
      { id: 'isaac-sim', name: 'Isaac Sim', category: 'simulation', description: 'NVIDIA Isaac Sim', selected: false },
      { id: 'lidar-sim', name: 'Lidar Simulation', category: 'sensors', description: 'Lidar sensor simulation framework', selected: false }
    ],
    mbseProcess: null,
    pipelineStages: [
      { id: 'sensor-setup', name: 'Sensor Setup', description: 'Configure Lidar sensor parameters and mounting', tools: ['Isaac Sim', 'Omniverse'], inputs: ['Sensor specifications', 'Mounting requirements'], outputs: ['Sensor configuration', 'Mounting model'], order: 1 },
      { id: 'environment-modeling', name: 'Environment Modeling', description: 'Create test environment with various terrain and obstacles', tools: ['Omniverse', 'Cesium'], inputs: ['Terrain data', 'Obstacle models'], outputs: ['Test environment', 'Scenario setup'], order: 2 },
      { id: 'sensor-testing', name: 'Sensor Testing', description: 'Execute Lidar sensor tests in simulated environment', tools: ['Isaac Sim', 'Lidar Sim'], inputs: ['Test environment', 'Sensor configuration'], outputs: ['Point cloud data', 'Detection results'], order: 3 },
      { id: 'performance-analysis', name: 'Performance Analysis', description: 'Analyze Lidar sensor performance metrics', tools: ['MATLAB', 'Python'], inputs: ['Point cloud data', 'Ground truth'], outputs: ['Performance metrics', 'Analysis report'], order: 4 },
      { id: 'integration-validation', name: 'Integration Validation', description: 'Validate sensor integration with vehicle systems', tools: ['ModelCenter', 'Cameo'], inputs: ['Performance metrics', 'System requirements'], outputs: ['Integration report', 'Validation results'], order: 5 }
    ],
    inputs: [
      { id: 'input1', name: 'Lidar specifications', type: 'document', description: 'Lidar sensor technical specifications', required: true },
      { id: 'input2', name: 'Test scenarios', type: 'document', description: 'Test scenarios and environmental conditions', required: true },
      { id: 'input3', name: 'Vehicle model', type: 'model', description: 'XM-30 vehicle 3D model', required: true }
    ],
    outputs: [
      { id: 'output1', name: 'Point cloud data', type: 'data', description: 'Raw Lidar point cloud data', required: true },
      { id: 'output2', name: 'Detection results', type: 'data', description: 'Object detection and classification results', required: true },
      { id: 'output3', name: 'Performance report', type: 'document', description: 'Sensor performance analysis report', required: true }
    ],
    simulationTools: [
      { id: 'lidar-sim', name: 'Lidar Simulator', type: 'Sensor Simulation', description: 'Realistic Lidar sensor simulation', required: true, category: 'Sensors' }
    ],
    testConfig: {
      environment: 'terrain',
      description: 'Test Lidar sensor integration in various terrain environments for XM-30 combat vehicle.',
      parameters: [
        { name: 'terrainType', type: 'select', required: true, options: ['Desert', 'Forest', 'Urban', 'Mountain'], description: 'Select terrain type' },
        { name: 'weatherConditions', type: 'select', required: true, options: ['Clear', 'Rain', 'Fog', 'Dust'], description: 'Weather conditions' },
        { name: 'sensorRange', type: 'number', required: true, description: 'Lidar sensor range in meters' },
        { name: 'scanFrequency', type: 'number', required: true, description: 'Scan frequency in Hz' },
        { name: 'testDuration', type: 'number', required: true, description: 'Test duration in minutes' }
      ]
    },
    testRoute: '/digital-twin/test?template=xm30-lidar-test',
  },
  {
    id: 'xm30-camera-test',
    title: 'XM-30 Camera System Validation',
    description: 'Multi-spectral camera system testing and validation for XM-30 situational awareness',
    useCase: 'XM-30 camera system performance and integration testing',
    category: 'sensors',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
    technologies: [
      { id: 'omniverse', name: 'Omniverse', category: 'simulation', description: 'NVIDIA Omniverse platform', selected: false },
      { id: 'isaac-sim', name: 'Isaac Sim', category: 'simulation', description: 'NVIDIA Isaac Sim', selected: false },
      { id: 'computer-vision', name: 'Computer Vision', category: 'ai', description: 'Computer vision processing pipeline', selected: false }
    ],
    mbseProcess: null,
    pipelineStages: [
      { id: 'camera-setup', name: 'Camera Setup', description: 'Configure multi-spectral camera parameters', tools: ['Isaac Sim', 'Omniverse'], inputs: ['Camera specifications', 'Mounting requirements'], outputs: ['Camera configuration', 'Mounting model'], order: 1 },
      { id: 'scene-generation', name: 'Scene Generation', description: 'Generate realistic test scenes with various lighting conditions', tools: ['Omniverse', 'Isaac Sim'], inputs: ['Scene models', 'Lighting conditions'], outputs: ['Test scenes', 'Image sequences'], order: 2 },
      { id: 'image-processing', name: 'Image Processing', description: 'Process camera images and extract features', tools: ['OpenCV', 'Computer Vision'], inputs: ['Raw images', 'Processing parameters'], outputs: ['Processed images', 'Feature data'], order: 3 },
      { id: 'object-detection', name: 'Object Detection', description: 'Perform object detection and classification', tools: ['YOLO', 'TensorFlow'], inputs: ['Processed images'], outputs: ['Detection results', 'Classification data'], order: 4 },
      { id: 'performance-evaluation', name: 'Performance Evaluation', description: 'Evaluate camera system performance metrics', tools: ['MATLAB', 'Python'], inputs: ['Detection results', 'Ground truth'], outputs: ['Performance metrics', 'Evaluation report'], order: 5 }
    ],
    inputs: [
      { id: 'input1', name: 'Camera specifications', type: 'document', description: 'Multi-spectral camera specifications', required: true },
      { id: 'input2', name: 'Test scenes', type: 'model', description: '3D test scenes and scenarios', required: true },
      { id: 'input3', name: 'Lighting conditions', type: 'data', description: 'Various lighting and environmental conditions', required: true }
    ],
    outputs: [
      { id: 'output1', name: 'Raw images', type: 'data', description: 'Raw camera image data', required: true },
      { id: 'output2', name: 'Detection results', type: 'data', description: 'Object detection and classification results', required: true },
      { id: 'output3', name: 'Performance metrics', type: 'data', description: 'Camera system performance metrics', required: true }
    ],
    simulationTools: [
      { id: 'camera-sim', name: 'Camera Simulator', type: 'Sensor Simulation', description: 'Realistic camera sensor simulation', required: true, category: 'Sensors' }
    ],
    testConfig: {
      environment: 'visual',
      description: 'Test multi-spectral camera system in various lighting and environmental conditions.',
      parameters: [
        { name: 'lightingCondition', type: 'select', required: true, options: ['Daylight', 'Night', 'Low-light', 'Infrared'], description: 'Lighting condition' },
        { name: 'weatherCondition', type: 'select', required: true, options: ['Clear', 'Rain', 'Fog', 'Dust'], description: 'Weather condition' },
        { name: 'cameraResolution', type: 'select', required: true, options: ['HD', '4K', '8K'], description: 'Camera resolution' },
        { name: 'frameRate', type: 'number', required: true, description: 'Frame rate in FPS' },
        { name: 'testDuration', type: 'number', required: true, description: 'Test duration in minutes' }
      ]
    },
    testRoute: '/digital-twin/test?template=xm30-camera-test',
  },
  {
    id: 'xm30-radar-test',
    title: 'XM-30 Radar System Integration',
    description: 'Advanced radar system testing and integration for XM-30 threat detection and tracking',
    useCase: 'XM-30 radar system performance and threat detection validation',
    category: 'sensors',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
    technologies: [
      { id: 'omniverse', name: 'Omniverse', category: 'simulation', description: 'NVIDIA Omniverse platform', selected: false },
      { id: 'isaac-sim', name: 'Isaac Sim', category: 'simulation', description: 'NVIDIA Isaac Sim', selected: false },
      { id: 'radar-sim', name: 'Radar Simulation', category: 'sensors', description: 'Radar system simulation framework', selected: false }
    ],
    mbseProcess: null,
    pipelineStages: [
      { id: 'radar-setup', name: 'Radar Setup', description: 'Configure radar system parameters and positioning', tools: ['Isaac Sim', 'Omniverse'], inputs: ['Radar specifications', 'Mounting requirements'], outputs: ['Radar configuration', 'Mounting model'], order: 1 },
      { id: 'target-generation', name: 'Target Generation', description: 'Generate moving targets and threat scenarios', tools: ['Omniverse', 'Isaac Sim'], inputs: ['Target models', 'Movement patterns'], outputs: ['Target scenarios', 'Movement data'], order: 2 },
      { id: 'radar-simulation', name: 'Radar Simulation', description: 'Simulate radar detection and tracking', tools: ['Radar Sim', 'Isaac Sim'], inputs: ['Target scenarios', 'Radar configuration'], outputs: ['Radar returns', 'Tracking data'], order: 3 },
      { id: 'signal-processing', name: 'Signal Processing', description: 'Process radar signals and extract target information', tools: ['MATLAB', 'Signal Processing'], inputs: ['Radar returns'], outputs: ['Processed signals', 'Target data'], order: 4 },
      { id: 'threat-assessment', name: 'Threat Assessment', description: 'Assess threats and generate alerts', tools: ['Threat Analysis', 'AI/ML'], inputs: ['Target data', 'Threat models'], outputs: ['Threat assessment', 'Alert system'], order: 5 }
    ],
    inputs: [
      { id: 'input1', name: 'Radar specifications', type: 'document', description: 'Radar system technical specifications', required: true },
      { id: 'input2', name: 'Target scenarios', type: 'model', description: 'Moving target scenarios and patterns', required: true },
      { id: 'input3', name: 'Threat models', type: 'data', description: 'Threat classification and assessment models', required: true }
    ],
    outputs: [
      { id: 'output1', name: 'Radar returns', type: 'data', description: 'Raw radar return data', required: true },
      { id: 'output2', name: 'Tracking data', type: 'data', description: 'Target tracking and trajectory data', required: true },
      { id: 'output3', name: 'Threat assessment', type: 'data', description: 'Threat assessment and classification results', required: true }
    ],
    simulationTools: [
      { id: 'radar-sim', name: 'Radar Simulator', type: 'Sensor Simulation', description: 'Realistic radar system simulation', required: true, category: 'Sensors' }
    ],
    testConfig: {
      environment: 'electromagnetic',
      description: 'Test radar system performance in various electromagnetic environments.',
      parameters: [
        { name: 'radarType', type: 'select', required: true, options: ['Active', 'Passive', 'Multi-mode'], description: 'Radar type' },
        { name: 'frequency', type: 'number', required: true, description: 'Radar frequency in GHz' },
        { name: 'power', type: 'number', required: true, description: 'Transmit power in Watts' },
        { name: 'targetCount', type: 'number', required: true, description: 'Number of targets in scenario' },
        { name: 'testDuration', type: 'number', required: true, description: 'Test duration in minutes' }
      ]
    },
    testRoute: '/digital-twin/test?template=xm30-radar-test',
  },
  {
    id: 'xm30-sensor-fusion',
    title: 'XM-30 Multi-Sensor Fusion Test',
    description: 'Comprehensive testing of sensor fusion algorithms integrating Lidar, Camera, and Radar data',
    useCase: 'XM-30 multi-sensor fusion performance and reliability validation',
    category: 'sensors',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
    technologies: [
      { id: 'omniverse', name: 'Omniverse', category: 'simulation', description: 'NVIDIA Omniverse platform', selected: false },
      { id: 'isaac-sim', name: 'Isaac Sim', category: 'simulation', description: 'NVIDIA Isaac Sim', selected: false },
      { id: 'sensor-fusion', name: 'Sensor Fusion', category: 'ai', description: 'Multi-sensor fusion algorithms', selected: false }
    ],
    mbseProcess: null,
    pipelineStages: [
      { id: 'sensor-synchronization', name: 'Sensor Synchronization', description: 'Synchronize data from multiple sensors', tools: ['Isaac Sim', 'Time Sync'], inputs: ['Lidar data', 'Camera data', 'Radar data'], outputs: ['Synchronized data', 'Time stamps'], order: 1 },
      { id: 'data-alignment', name: 'Data Alignment', description: 'Align sensor data in common coordinate system', tools: ['Coordinate Transform', 'Calibration'], inputs: ['Synchronized data', 'Calibration data'], outputs: ['Aligned data', 'Transform matrices'], order: 2 },
      { id: 'feature-extraction', name: 'Feature Extraction', description: 'Extract features from each sensor modality', tools: ['Feature Extraction', 'AI/ML'], inputs: ['Aligned data'], outputs: ['Features', 'Descriptors'], order: 3 },
      { id: 'fusion-algorithm', name: 'Fusion Algorithm', description: 'Apply sensor fusion algorithms', tools: ['Sensor Fusion', 'Kalman Filter'], inputs: ['Features', 'Fusion parameters'], outputs: ['Fused data', 'Confidence scores'], order: 4 },
      { id: 'performance-evaluation', name: 'Performance Evaluation', description: 'Evaluate fusion performance and reliability', tools: ['Performance Analysis', 'Reliability Testing'], inputs: ['Fused data', 'Ground truth'], outputs: ['Performance metrics', 'Reliability report'], order: 5 }
    ],
    inputs: [
      { id: 'input1', name: 'Lidar data', type: 'data', description: 'Point cloud data from Lidar sensor', required: true },
      { id: 'input2', name: 'Camera data', type: 'data', description: 'Image data from camera sensors', required: true },
      { id: 'input3', name: 'Radar data', type: 'data', description: 'Radar return and tracking data', required: true },
      { id: 'input4', name: 'Calibration data', type: 'data', description: 'Sensor calibration and alignment data', required: true }
    ],
    outputs: [
      { id: 'output1', name: 'Fused data', type: 'data', description: 'Fused sensor data with confidence scores', required: true },
      { id: 'output2', name: 'Object tracks', type: 'data', description: 'Multi-sensor object tracking results', required: true },
      { id: 'output3', name: 'Performance metrics', type: 'data', description: 'Fusion performance and reliability metrics', required: true }
    ],
    simulationTools: [
      { id: 'fusion-engine', name: 'Fusion Engine', type: 'AI/ML', description: 'Multi-sensor fusion processing engine', required: true, category: 'AI/ML' }
    ],
    testConfig: {
      environment: 'multi-sensor',
      description: 'Test multi-sensor fusion performance in complex scenarios.',
      parameters: [
        { name: 'fusionAlgorithm', type: 'select', required: true, options: ['Kalman Filter', 'Particle Filter', 'Deep Learning'], description: 'Fusion algorithm type' },
        { name: 'sensorConfiguration', type: 'multiselect', required: true, options: ['Lidar', 'Camera', 'Radar'], description: 'Sensors to include in fusion' },
        { name: 'scenarioComplexity', type: 'select', required: true, options: ['Simple', 'Medium', 'Complex'], description: 'Scenario complexity level' },
        { name: 'updateRate', type: 'number', required: true, description: 'Fusion update rate in Hz' },
        { name: 'testDuration', type: 'number', required: true, description: 'Test duration in minutes' }
      ]
    },
    testRoute: '/digital-twin/test?template=xm30-sensor-fusion',
  }
];

// Before initializing templates, ensure all existingTemplates have simulationTools: []
const normalizedExistingTemplates = existingTemplates.map(t => ({ ...t, simulationTools: t.simulationTools ?? [] }));

type WizardStep = 'type' | 'location' | 'review';
type WorkflowStep = 'template-selection' | 'requirements-analysis' | 'system-design' | 'simulation-setup' | 'validation-testing' | 'deployment-integration' | 'completion';

// Add modal component for editing TemplateIO
function IOEditModal({ open, onClose, onSave, initial }: { open: boolean, onClose: () => void, onSave: (io: TemplateIO) => void, initial?: TemplateIO }) {
  const [form, setForm] = useState<TemplateIO>(initial || {
    id: `io-${Date.now()}`,
    name: '',
    type: '',
    description: '',
    unit: '',
    category: '',
    required: true,
    relatedStage: ''
  });
  React.useEffect(() => {
    if (initial) setForm(initial);
  }, [initial]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-6 w-full max-w-lg">
        <h2 className="text-xl font-bold text-foundry-100 mb-4">{initial ? 'Edit' : 'Add'} Item</h2>
        <div className="space-y-3">
          <input className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100" placeholder="Type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} />
          <input className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100" placeholder="Unit (optional)" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} />
          <input className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100" placeholder="Category (optional)" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
          <div className="flex items-center gap-2">
            <label className="text-foundry-300">Required</label>
            <input type="checkbox" checked={form.required} onChange={e => setForm({ ...form, required: e.target.checked })} />
          </div>
          <input className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100" placeholder="Related Stage (optional)" value={form.relatedStage} onChange={e => setForm({ ...form, relatedStage: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded">Cancel</button>
          <button onClick={() => onSave({ ...form, id: form.id || `io-${Date.now()}` })} className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 font-semibold">Save</button>
        </div>
      </div>
    </div>
  );
}

// Add SysML Diagram Modal
function SysMLDiagramModal({ open, onClose, template }: { open: boolean, onClose: () => void, template: Template }) {
  const [tab, setTab] = useState<'requirements' | 'bdd' | 'ibd' | 'activity' | 'parametric' | 'trace'>('requirements');
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [editNode, setEditNode] = useState<any>(null);

  // --- Diagram node/edge generation for each type ---
  // Requirements Diagram: Only connect requirements to blocks with matching relatedStage
  const reqNodes = template.inputs.map((input, i) => ({
    id: `req-${input.id}`,
    type: 'input',
    data: { label: `Requirement: ${input.name}` },
    position: { x: 0, y: i * 100 },
    style: { background: '#1e293b', color: '#fff', border: '2px solid #38bdf8' },
    meta: input
  }));
  const blockNodes = template.outputs.map((output, i) => ({
    id: `block-${output.id}`,
    type: 'default',
    data: { label: `Block: ${output.name}` },
    position: { x: 400, y: i * 100 },
    style: { background: '#0f172a', color: '#fff', border: '2px solid #a3e635' },
    meta: output
  }));
  const reqEdges = template.inputs.flatMap((input) =>
    template.outputs
      .filter(output => !input.relatedStage || input.relatedStage === output.relatedStage)
      .map(output => ({
        id: `e-req-${input.id}-${output.id}`,
        source: `req-${input.id}`,
        target: `block-${output.id}`,
        animated: true,
        style: { stroke: '#38bdf8' },
      }))
  );

  // Block Definition Diagram (BDD): Only connect blocks to sim tools with matching category
  const bddNodes = [
    ...blockNodes,
    ...template.simulationTools.map((tool, i) => ({
      id: `sim-${tool.id}`,
      type: 'default',
      data: { label: `SimTool: ${tool.name}` },
      position: { x: 700, y: i * 100 },
      style: { background: '#334155', color: '#fff', border: '2px solid #fbbf24' },
      meta: tool
    })),
  ];
  const bddEdges = template.simulationTools.flatMap((tool) =>
    template.outputs
      .filter(output => tool.category && output.category && tool.category === output.category)
      .map(output => ({
        id: `e-bdd-${tool.id}-${output.id}`,
        source: `block-${output.id}`,
        target: `sim-${tool.id}`,
        animated: true,
        style: { stroke: '#fbbf24' },
      }))
  );

  // Internal Block Diagram (IBD): Connect blocks with same category
  const ibdNodes = blockNodes;
  const ibdEdges = template.outputs.flatMap((output, i) =>
    template.outputs.slice(i + 1).filter(other => output.category && other.category && output.category === other.category).map((other, j) => ({
      id: `e-ibd-${output.id}-${other.id}`,
      source: `block-${output.id}`,
      target: `block-${other.id}`,
      style: { stroke: '#a3e635', strokeDasharray: '4 2' },
    }))
  );

  // Activity Diagram: pipeline stages
  const activityNodes = template.pipelineStages.map((stage, i) => ({
    id: `act-${stage.id}`,
    type: 'default',
    data: { label: `Activity: ${stage.name}` },
    position: { x: 100 + i * 200, y: 100 },
    style: { background: '#0ea5e9', color: '#fff', border: '2px solid #f472b6' },
    meta: stage
  }));
  const activityEdges = template.pipelineStages.slice(1).map((stage, i) => ({
    id: `e-act-${template.pipelineStages[i].id}-${stage.id}`,
    source: `act-${template.pipelineStages[i].id}`,
    target: `act-${stage.id}`,
    animated: true,
    style: { stroke: '#f472b6' },
  }));

  // Parametric Diagram: sim tools
  const paramNodes = template.simulationTools.map((tool, i) => ({
    id: `param-${tool.id}`,
    type: 'default',
    data: { label: `Param: ${tool.name}` },
    position: { x: 100 + i * 200, y: 100 },
    style: { background: '#fbbf24', color: '#fff', border: '2px solid #0ea5e9' },
    meta: tool
  }));
  const paramEdges = template.simulationTools.slice(1).map((tool, i) => ({
    id: `e-param-${template.simulationTools[i].id}-${tool.id}`,
    source: `param-${template.simulationTools[i].id}`,
    target: `param-${tool.id}`,
    style: { stroke: '#0ea5e9', strokeDasharray: '2 2' },
  }));

  // Pick nodes/edges based on tab
  let nodes: any[] = [], edges: any[] = [];
  if (tab === 'requirements') { nodes = reqNodes.concat(blockNodes); edges = reqEdges; }
  if (tab === 'bdd') { nodes = bddNodes; edges = bddEdges; }
  if (tab === 'ibd') { nodes = ibdNodes; edges = ibdEdges; }
  if (tab === 'activity') { nodes = activityNodes; edges = activityEdges; }
  if (tab === 'parametric') { nodes = paramNodes; edges = paramEdges; }
  if (tab === 'trace') {
    // For traceability matrix, we'll use a simple table representation
    // No specific nodes/edges for the matrix itself, but we can add a placeholder
    // or generate a minimal representation if needed for ReactFlow.
    // For now, we'll just show the table.
    nodes = [];
    edges = [];
  }

  // Export as SVG
  const exportSVG = () => {
    const svg = document.querySelector('.react-flow__renderer svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.title.replace(/\s+/g, '_')}_${tab}_sysml.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Add state for traceability matrix
  const [traceFilter, setTraceFilter] = useState<string>('');
  interface TraceRow {
    requirement: string;
    block: string;
    activity: string;
    output: string;
  }
  const traceRows: TraceRow[] = useMemo(() => {
    // Example: map requirements to blocks, activities, outputs
    const reqs = (template.inputs || []) as { name?: string; id?: string }[];
    const blocks = (template.pipelineStages || []) as { name?: string; id?: string }[];
    const activities = (template.pipelineStages || []) as { name?: string; id?: string }[];
    const outputs = (template.outputs || []) as { name?: string; id?: string }[];
    // For demo: create all possible mappings (customize as needed)
    let rows: TraceRow[] = [];
    reqs.forEach(req => {
      blocks.forEach(block => {
        activities.forEach(act => {
          outputs.forEach(out => {
            rows.push({
              requirement: req.name || req.id || '',
              block: block.name || block.id || '',
              activity: act.name || act.id || '',
              output: out.name || out.id || '',
            });
          });
        });
      });
    });
    return rows;
  }, [template]);

  // Add generateXMIFromTemplate utility
  function generateXMIFromTemplate(template: any): string {
    // Enhanced XMI structure for comprehensive SysML elements
    let xmi = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xmi += `<XMI xmlns:uml="http://www.omg.org/spec/UML/20090901" xmlns:xmi="http://www.omg.org/XMI" xmlns:sysml="http://www.omg.org/spec/SysML/20090901" xmi:version="2.1">\n`;
    xmi += `<uml:Model xmi:id="model_1" name="${template.title || 'Template'}" visibility="public">\n`;
    
    // Requirements
    (template.inputs || []).forEach((req: { name?: string; description?: string; type?: string; id?: string }, index: number) => {
      xmi += `  <sysml:Requirement xmi:id="req_${index}" name="${req.name || 'Requirement'}" description="${req.description || ''}" requirementType="${req.type || 'functional'}">\n`;
      xmi += `    <ownedComment xmi:id="comment_req_${index}">\n`;
      xmi += `      <body>${req.description || ''}</body>\n`;
      xmi += `    </ownedComment>\n`;
      xmi += `  </sysml:Requirement>\n`;
    });
    
    // Blocks (pipeline stages)
    (template.pipelineStages || []).forEach((stage: { name?: string; description?: string; id?: string }, index: number) => {
      xmi += `  <sysml:Block xmi:id="block_${index}" name="${stage.name || 'Block'}" description="${stage.description || ''}">\n`;
      xmi += `    <ownedComment xmi:id="comment_block_${index}">\n`;
      xmi += `      <body>${stage.description || ''}</body>\n`;
      xmi += `    </ownedComment>\n`;
      xmi += `  </sysml:Block>\n`;
    });
    
    // Activities
    (template.pipelineStages || []).forEach((act: { name?: string; description?: string; id?: string }, index: number) => {
      xmi += `  <uml:Activity xmi:id="activity_${index}" name="${act.name || 'Activity'}" description="${act.description || ''}">\n`;
      xmi += `    <ownedComment xmi:id="comment_activity_${index}">\n`;
      xmi += `      <body>${act.description || ''}</body>\n`;
      xmi += `    </ownedComment>\n`;
      xmi += `  </uml:Activity>\n`;
    });
    
    // Outputs as Properties
    (template.outputs || []).forEach((out: { name?: string; type?: string; description?: string; id?: string }, index: number) => {
      xmi += `  <uml:Property xmi:id="output_${index}" name="${out.name || 'Output'}" type="String">\n`;
      xmi += `    <ownedComment xmi:id="comment_output_${index}">\n`;
      xmi += `      <body>${out.description || ''}</body>\n`;
      xmi += `    </ownedComment>\n`;
      xmi += `  </uml:Property>\n`;
    });
    
    // Simulation Tools
    (template.simulationTools || []).forEach((tool: { name?: string; type?: string; description?: string; id?: string }, index: number) => {
      xmi += `  <sysml:Block xmi:id="tool_${index}" name="${tool.name || 'Tool'}" stereotype="SimulationTool">\n`;
      xmi += `    <ownedComment xmi:id="comment_tool_${index}">\n`;
      xmi += `      <body>${tool.description || ''}</body>\n`;
      xmi += `    </ownedComment>\n`;
      xmi += `  </sysml:Block>\n`;
    });
    
    // Relationships
    let relIndex = 0;
    (template.inputs || []).forEach((req: any, reqIndex: number) => {
      (template.pipelineStages || []).forEach((stage: any, stageIndex: number) => {
        xmi += `  <uml:Dependency xmi:id="rel_${relIndex++}" name="satisfies" source="req_${reqIndex}" target="block_${stageIndex}">\n`;
        xmi += `    <ownedComment xmi:id="comment_rel_${relIndex-1}">\n`;
        xmi += `      <body>Requirement ${req.name} is satisfied by ${stage.name}</body>\n`;
        xmi += `    </ownedComment>\n`;
        xmi += `  </uml:Dependency>\n`;
      });
    });
    
    xmi += `</uml:Model>\n</XMI>`;
    return xmi;
  }

  // Add generateTraceabilityCSV utility function
  function generateTraceabilityCSV(rows: TraceRow[]): string {
    const headers = ['Requirement/Input', 'Block/Stage', 'Activity', 'Output', 'Status'];
    const csvContent = [
      headers.join(','),
      ...rows.map(row => [
        `"${row.requirement}"`,
        `"${row.block}"`,
        `"${row.activity}"`,
        `"${row.output}"`,
        '"Pending"'
      ].join(','))
    ].join('\n');
    return csvContent;
  }

  // Node click handler
  const onNodeClick = (_: any, node: any) => {
    setSelectedNode(node);
    setEditNode(node.meta);
  };
  // Save node edit
  function saveNodeEdit(editedNode: any) {
    // Update the template data based on the edited node
    if (editedNode.id?.startsWith('trace-')) {
      // Update traceability matrix row
      const index = parseInt(editedNode.id.split('-')[1]);
      const newTraceRows = [...traceRows];
      newTraceRows[index] = {
        requirement: editedNode.requirement,
        block: editedNode.block,
        activity: editedNode.activity,
        output: editedNode.output
      };
      // Note: In a real implementation, you'd update the template state here
      console.log('Updated traceability row:', newTraceRows[index]);
    } else {
      // Update specific template elements based on node type
      console.log('Updated node:', editedNode);
    }
    
    setEditNode(null);
    setSelectedNode(null);
    // Force re-render of diagrams
    // In a real implementation, you'd update the template state and trigger re-render
  }
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="bg-foundry-900 border border-foundry-700 rounded-lg p-6 w-full max-w-5xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foundry-100">SysML Diagram</h2>
          <button onClick={onClose} className="text-foundry-400 hover:text-foundry-200">✕</button>
        </div>
        <div className="flex gap-2 mb-4">
          <button onClick={() => setTab('requirements')} className={`px-3 py-1 rounded ${tab === 'requirements' ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-100'}`}>Requirements</button>
          <button onClick={() => setTab('bdd')} className={`px-3 py-1 rounded ${tab === 'bdd' ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-100'}`}>BDD</button>
          <button onClick={() => setTab('ibd')} className={`px-3 py-1 rounded ${tab === 'ibd' ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-100'}`}>IBD</button>
          <button onClick={() => setTab('activity')} className={`px-3 py-1 rounded ${tab === 'activity' ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-100'}`}>Activity</button>
          <button onClick={() => setTab('parametric')} className={`px-3 py-1 rounded ${tab === 'parametric' ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-100'}`}>Parametric</button>
          <button onClick={() => setTab('trace')} className={`px-3 py-1 rounded ${tab === 'trace' ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-100'}`}>Traceability Matrix</button>
        </div>
        <div className="flex-1 min-h-[400px] bg-foundry-800 rounded mb-4">
          <ReactFlow nodes={nodes} edges={edges} fitView style={{ width: '100%', height: 400 }} onNodeClick={onNodeClick}>
            <MiniMap />
            <Controls />
            <Background color="#334155" gap={16} />
          </ReactFlow>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={exportSVG} className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700">Export SVG</button>
          <button onClick={() => {
            const xmi = generateXMIFromTemplate(template);
            const blob = new Blob([xmi], { type: 'application/xml' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${template.title.replace(/\s+/g, '_')}_sysml.xmi`;
            a.click();
            URL.revokeObjectURL(url);
          }} className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">Export XMI</button>
        </div>
        {/* Node metadata panel/modal */}
        {selectedNode && editNode && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-bold text-foundry-100 mb-4">Edit Node Metadata</h3>
              <form onSubmit={e => { e.preventDefault(); saveNodeEdit(editNode); }}>
                <div className="space-y-2 text-foundry-100">
                  {Object.entries(editNode).map(([k, v]) => (
                    k === 'id' ? (
                      <div key={k}><span className="font-semibold">{k}:</span> {String(v)}</div>
                    ) : (
                      <div key={k}>
                        <span className="font-semibold">{k}:</span>
                        <input
                          className="ml-2 p-1 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                          value={String(v)}
                          onChange={e => setEditNode({ ...editNode, [k]: e.target.value })}
                        />
                      </div>
                    )
                  ))}
                </div>
                <div className="flex justify-end gap-2 mt-6">
                  <button type="button" onClick={() => { setEditNode(null); setSelectedNode(null); }} className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700">Save</button>
                </div>
              </form>
            </div>
          </div>
        )}
        {tab === 'trace' && (
          <div className="space-y-4 p-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-foundry-100">Traceability Matrix</h3>
              <div className="flex gap-2">
                <input
                  className="p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                  placeholder="Filter matrix..."
                  value={traceFilter}
                  onChange={e => setTraceFilter(e.target.value)}
                />
                <button
                  onClick={() => {
                    const csv = generateTraceabilityCSV(traceRows.filter(row =>
                      Object.values(row).some(v => String(v).toLowerCase().includes(traceFilter.toLowerCase()))
                    ));
                    const blob = new Blob([csv], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${template.title || 'template'}_traceability.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                >
                  Export CSV
                </button>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full border border-foundry-700 text-foundry-100">
                <thead>
                  <tr className="bg-foundry-800">
                    <th className="border px-3 py-2 text-left">Requirement/Input</th>
                    <th className="border px-3 py-2 text-left">Block/Stage</th>
                    <th className="border px-3 py-2 text-left">Activity</th>
                    <th className="border px-3 py-2 text-left">Output</th>
                    <th className="border px-3 py-2 text-left">Status</th>
                    <th className="border px-3 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {traceRows.filter(row =>
                    Object.values(row).some(v => String(v).toLowerCase().includes(traceFilter.toLowerCase()))
                  ).map((row, i) => (
                    <tr key={i} className="hover:bg-foundry-700">
                      <td className="border px-3 py-2">{row.requirement}</td>
                      <td className="border px-3 py-2">{row.block}</td>
                      <td className="border px-3 py-2">{row.activity}</td>
                      <td className="border px-3 py-2">{row.output}</td>
                      <td className="border px-3 py-2">
                        <select 
                          className="bg-foundry-700 border border-foundry-600 rounded px-2 py-1"
                          defaultValue="pending"
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="blocked">Blocked</option>
                        </select>
                      </td>
                      <td className="border px-3 py-2">
                        <button
                          onClick={() => {
                            setSelectedNode({ ...row, id: `trace-${i}` });
                            setEditNode({ ...row, id: `trace-${i}` });
                          }}
                          className="px-2 py-1 bg-accent-600 text-white rounded text-sm hover:bg-accent-700"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="text-sm text-foundry-400">
              Showing {traceRows.filter(row =>
                Object.values(row).some(v => String(v).toLowerCase().includes(traceFilter.toLowerCase()))
              ).length} of {traceRows.length} traceability relationships
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Add MBSE Workflow Component
function MBSEWorkflowModal({ open, onClose, template }: { open: boolean, onClose: () => void, template: Template }) {
  const [currentStep, setCurrentStep] = useState<WorkflowStep>('template-selection');
  const [workflowData, setWorkflowData] = useState<any>({});
  const [progress, setProgress] = useState(0);
  const [completedWorkflowSteps, setCompletedWorkflowSteps] = useState<Set<WorkflowStep>>(new Set());
  const [workflowProgressId, setWorkflowProgressId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Fetch workflow progress on mount
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    fetch(`/api/workflow-progress?template_id=${template.id}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const wp = data[0];
          setWorkflowProgressId(wp.id);
          setCurrentStep(wp.current_step);
          setWorkflowData(wp.step_data || {});
        }
        setLoading(false);
      })
      .catch(e => {
        console.warn('Failed to load workflow progress:', e.message);
        setError('Failed to load workflow progress');
        setLoading(false);
      });
  }, [open, template.id]);

  // Fetch simulation configs on entering simulation-setup step
  useEffect(() => {
    if (currentStep !== 'simulation-setup' || !open || !workflowProgressId) return;
    setLoading(true);
    fetch(`/api/simulation-configs?workflow_progress_id=${workflowProgressId}&template_id=${template.id}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Pre-fill workflowData for each tool
          const newData: any = { ...workflowData };
          data.forEach(cfg => {
            newData[`sim_${cfg.tool_name}`] = cfg.config_data?.config || '';
            newData[`simFiles_${cfg.tool_name}`] = cfg.attached_files || [];
          });
          setWorkflowData(newData);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [currentStep, open, workflowProgressId, template.id]);

  // Save workflow progress to backend
  const saveWorkflowProgress = (stepOverride?: WorkflowStep, dataOverride?: any) => {
    const payload = {
      user_id: null, // Add user if available
      template_id: template.id,
      current_step: stepOverride || currentStep,
      step_data: dataOverride || workflowData,
    };
    const method = workflowProgressId ? 'PUT' : 'POST';
    const url = workflowProgressId ? `/api/workflow-progress/${workflowProgressId}` : '/api/workflow-progress';
    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        return res.json();
      })
      .then(data => {
        if (data.id) setWorkflowProgressId(data.id);
      })
      .catch(e => {
        console.warn('Failed to save workflow progress:', e.message);
      });
  };

  // Save on step change
  useEffect(() => {
    if (!open) return;
    saveWorkflowProgress();
    // eslint-disable-next-line
  }, [currentStep]);

  // Save on data change with debounce
  useEffect(() => {
    if (!open) return;
    const timeoutId = setTimeout(() => {
      saveWorkflowProgress();
    }, 500); // Debounce for 500ms
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line
  }, [workflowData]);

  // File upload helper
  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/artifacts/upload', { method: 'POST', body: formData });
    return res.json(); // Should return file metadata
  };

  // Save simulation config to backend
  const saveSimulationConfig = (toolName: string, config: string, attachedFiles: any[] = []) => {
    const payload = {
      workflow_progress_id: workflowProgressId,
      template_id: template.id,
      tool_name: toolName,
      config_data: { config },
      attached_files: attachedFiles,
    };
    fetch('/api/simulation-configs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  };

  // Handle file upload for any step
  const handleFileUpload = async (files: File[], stepKey: string) => {
    try {
      const uploadedFiles = await Promise.all(
        files.map(async (file) => {
          if (file instanceof File) {
            return await uploadFile(file);
          }
          return file; // Already uploaded file metadata
        })
      );
      
      updateWorkflowData({ [stepKey]: uploadedFiles });
      
      // If this is simulation setup, also save to simulation configs
      if (currentStep === 'simulation-setup' && stepKey.startsWith('simFiles_')) {
        const toolName = stepKey.replace('simFiles_', '');
        const config = workflowData[`sim_${toolName}`] || '';
        saveSimulationConfig(toolName, config, uploadedFiles);
      }
    } catch (error) {
      console.error('Error uploading files:', error);
    }
  };

  const workflowSteps = [
    { id: 'template-selection', title: 'Template Selection', description: 'Review and confirm template details' },
    { id: 'requirements-analysis', title: 'Requirements Analysis', description: 'Define and analyze system requirements' },
    { id: 'system-design', title: 'System Design', description: 'Design system architecture and interfaces' },
    { id: 'simulation-setup', title: 'Simulation Setup', description: 'Configure simulation tools and parameters' },
    { id: 'validation-testing', title: 'Validation & Testing', description: 'Validate system against requirements' },
    { id: 'deployment-integration', title: 'Deployment & Integration', description: 'Deploy and integrate system components' },
    { id: 'completion', title: 'Completion', description: 'Review results and generate documentation' }
  ];

  const updateWorkflowData = (updates: any) => {
    setWorkflowData({ ...workflowData, ...updates });
  };

  // Check if a workflow step can be accessed
  const canAccessWorkflowStep = (stepId: WorkflowStep) => {
    const stepIndex = workflowSteps.findIndex(s => s.id === stepId);
    const currentIndex = workflowSteps.findIndex(s => s.id === currentStep);
    
    // Always allow current step and previous steps
    if (stepIndex <= currentIndex) return true;
    
    // For future steps, check if all previous steps are completed
    for (let i = 0; i < stepIndex; i++) {
      const step = workflowSteps[i];
      if (!completedWorkflowSteps.has(step.id as WorkflowStep)) {
        return false;
      }
    }
    return true;
  };

  // Navigate to a specific workflow step with validation
  const navigateToWorkflowStep = (stepId: WorkflowStep) => {
    if (canAccessWorkflowStep(stepId)) {
      const stepIndex = workflowSteps.findIndex(s => s.id === stepId);
      setCurrentStep(stepId);
      setProgress(((stepIndex + 1) / workflowSteps.length) * 100);
    }
  };

  const nextStep = () => {
    const currentIndex = workflowSteps.findIndex(s => s.id === currentStep);
    if (currentIndex < workflowSteps.length - 1) {
      const nextStepId = workflowSteps[currentIndex + 1].id as WorkflowStep;
      setCurrentStep(nextStepId);
      setProgress(((currentIndex + 2) / workflowSteps.length) * 100);
      // Mark current step as completed when moving to next
      setCompletedWorkflowSteps(prev => new Set([...prev, currentStep]));
    }
  };

  const prevStep = () => {
    const currentIndex = workflowSteps.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(workflowSteps[currentIndex - 1].id as WorkflowStep);
      setProgress((currentIndex / workflowSteps.length) * 100);
    }
  };

  const renderWorkflowStep = () => {
    switch (currentStep) {
      case 'template-selection':
        return (
          <div className="space-y-6">
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Template Overview</h3>
              <div className="space-y-3 text-sm">
                <div><strong className="text-foundry-300">Title:</strong> {template.title}</div>
                <div><strong className="text-foundry-300">Description:</strong> {template.description}</div>
                <div><strong className="text-foundry-300">Use Case:</strong> {template.useCase}</div>
                <div><strong className="text-foundry-300">Category:</strong> {template.category}</div>
                <div><strong className="text-foundry-300">Technologies:</strong> {template.technologies.length} selected</div>
                <div><strong className="text-foundry-300">Pipeline Stages:</strong> {template.pipelineStages.length} stages</div>
              </div>
            </div>
            
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">MBSE Process</h3>
              {template.mbseProcess ? (
                <div className="space-y-2">
                  <div><strong className="text-foundry-300">Process:</strong> {template.mbseProcess.name}</div>
                  <div><strong className="text-foundry-300">Description:</strong> {template.mbseProcess.description}</div>
                  <div><strong className="text-foundry-300">Stages:</strong></div>
                  <ul className="list-disc list-inside text-foundry-300 ml-4">
                    {template.mbseProcess.stages.map((stage, index) => (
                      <li key={index}>{stage}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-foundry-400">No MBSE process defined for this template.</p>
              )}
            </div>

            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Pipeline Stages</h3>
              <div className="space-y-3">
                {template.pipelineStages.map((stage, index) => (
                  <div key={stage.id} className="flex items-center space-x-3 p-2 bg-foundry-800 rounded">
                    <span className="w-6 h-6 bg-accent-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                      {stage.order}
                    </span>
                    <div>
                      <div className="font-medium text-foundry-100">{stage.name}</div>
                      <div className="text-sm text-foundry-400">{stage.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'requirements-analysis':
        return (
          <div className="space-y-6">
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Requirements Analysis</h3>
              <p className="text-foundry-300 mb-4">Define and analyze system requirements based on the template inputs.</p>
              
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-foundry-100">System Inputs</h4>
                {template.inputs.map((input, index) => (
                  <div key={input.id} className="p-3 bg-foundry-800 rounded border border-foundry-600 mb-6">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium text-foundry-100">{input.name}</div>
                      <span className={`px-2 py-1 text-xs rounded ${
                        input.required ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'
                      }`}>
                        {input.required ? 'Required' : 'Optional'}
                      </span>
                    </div>
                    <div className="text-sm text-foundry-400 mb-2">{input.description}</div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><strong className="text-foundry-300">Type:</strong> {input.type}</div>
                      {input.category && <div><strong className="text-foundry-300">Category:</strong> {input.category}</div>}
                      {input.unit && <div><strong className="text-foundry-300">Unit:</strong> {input.unit}</div>}
                    </div>
                    <div className="mt-3">
                      <textarea
                        placeholder="Enter requirement details..."
                        className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 text-sm"
                        rows={3}
                        value={workflowData[`req_${input.id}`] || ''}
                        onChange={(e) => updateWorkflowData({ [`req_${input.id}`]: e.target.value })}
                      />
                    </div>
                    {/* Multi-file upload */}
                    <div className="mt-4">
                      <label className="block text-foundry-300 text-sm mb-1">Attach files (optional):</label>
                      <input
                        type="file"
                        multiple
                        onChange={async e => {
                          const files = Array.from(e.target.files || []);
                          await handleFileUpload(files, `reqFiles_${input.id}`);
                          e.target.value = '';
                        }}
                        className="block w-full text-foundry-100 bg-foundry-700 border border-foundry-600 rounded p-2"
                      />
                      {/* Show uploaded files */}
                      {Array.isArray(workflowData[`reqFiles_${input.id}`]) && workflowData[`reqFiles_${input.id}`].length > 0 && (
                        <ul className="mt-2 space-y-1 text-foundry-100 text-xs">
                          {(workflowData[`reqFiles_${input.id}`] as any[]).map((file: any, i: number) => (
                            <li key={i} className="flex items-center gap-2">
                              <span>{file.original_name || file.name}</span>
                              <button
                                type="button"
                                className="text-red-400 hover:text-red-200 text-xs px-2 py-1 rounded"
                                onClick={() => {
                                  const arr = [...(workflowData[`reqFiles_${input.id}`] as any[])];
                                  arr.splice(i, 1);
                                  updateWorkflowData({ [`reqFiles_${input.id}`]: arr });
                                }}
                              >Remove</button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'system-design':
        return (
          <div className="space-y-6">
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">System Design</h3>
              <p className="text-foundry-300 mb-4">Design system architecture and interfaces based on the template outputs.</p>
              
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-foundry-100">System Outputs</h4>
                {template.outputs.map((output, index) => (
                  <div key={output.id} className="p-3 bg-foundry-800 rounded border border-foundry-600 mb-6">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium text-foundry-100">{output.name}</div>
                      <span className={`px-2 py-1 text-xs rounded ${
                        output.required ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'
                      }`}>
                        {output.required ? 'Required' : 'Optional'}
                      </span>
                    </div>
                    <div className="text-sm text-foundry-400 mb-2">{output.description}</div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><strong className="text-foundry-300">Type:</strong> {output.type}</div>
                      {output.category && <div><strong className="text-foundry-300">Category:</strong> {output.category}</div>}
                      {output.unit && <div><strong className="text-foundry-300">Unit:</strong> {output.unit}</div>}
                    </div>
                    <div className="mt-3">
                      <textarea
                        placeholder="Enter design specifications..."
                        className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 text-sm"
                        rows={3}
                        value={workflowData[`design_${output.id}`] || ''}
                        onChange={(e) => updateWorkflowData({ [`design_${output.id}`]: e.target.value })}
                      />
                    </div>
                    {/* Multi-file upload */}
                    <div className="mt-4">
                      <label className="block text-foundry-300 text-sm mb-1">Attach files (optional):</label>
                      <input
                        type="file"
                        multiple
                        onChange={async e => {
                          const files = Array.from(e.target.files || []);
                          await handleFileUpload(files, `designFiles_${output.id}`);
                          e.target.value = '';
                        }}
                        className="block w-full text-foundry-100 bg-foundry-700 border border-foundry-600 rounded p-2"
                      />
                      {Array.isArray(workflowData[`designFiles_${output.id}`]) && (workflowData[`designFiles_${output.id}`] as any[]).length > 0 && (
                        <ul className="mt-2 space-y-1 text-foundry-100 text-xs">
                          {(workflowData[`designFiles_${output.id}`] as any[]).map((file: any, i: number) => (
                            <li key={i} className="flex items-center gap-2">
                              <span>{file.original_name || file.name}</span>
                              <button
                                type="button"
                                className="text-red-400 hover:text-red-200 text-xs px-2 py-1 rounded"
                                onClick={() => {
                                  const arr = [...(workflowData[`designFiles_${output.id}`] as any[])];
                                  arr.splice(i, 1);
                                  updateWorkflowData({ [`designFiles_${output.id}`]: arr });
                                }}
                              >Remove</button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'simulation-setup':
        return (
          <div className="space-y-6">
            {/* Synthetic Environment Button */}
            <div className="flex justify-end mb-4">
              <button
                className="px-5 py-2 bg-accent-600 text-white rounded font-semibold shadow hover:bg-accent-700 transition"
                onClick={() => navigate('/scenario-builder')}
              >
                Go to Synthetic Environment
              </button>
            </div>
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Simulation Setup</h3>
              <p className="text-foundry-300 mb-4">Configure simulation tools and parameters for system analysis.</p>
              
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-foundry-100">Simulation Tools</h4>
                {template.simulationTools.length > 0 ? (
                  template.simulationTools.map((tool, index) => (
                    <div key={tool.id} className="p-3 bg-foundry-800 rounded border border-foundry-600 mb-6">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium text-foundry-100">{tool.name}</div>
                        <span className={`px-2 py-1 text-xs rounded ${
                          tool.required ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'
                        }`}>
                          {tool.required ? 'Required' : 'Optional'}
                        </span>
                      </div>
                      <div className="text-sm text-foundry-400 mb-2">{tool.description}</div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div><strong className="text-foundry-300">Type:</strong> {tool.type}</div>
                        {tool.category && <div><strong className="text-foundry-300">Category:</strong> {tool.category}</div>}
                      </div>
                      <div className="mt-3">
                        <textarea
                          placeholder="Enter simulation configuration..."
                          className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 text-sm"
                          rows={3}
                          value={workflowData[`sim_${tool.id}`] || ''}
                          onChange={(e) => updateWorkflowData({ [`sim_${tool.id}`]: e.target.value })}
                        />
                      </div>
                      {/* Multi-file upload */}
                      <div className="mt-4">
                        <label className="block text-foundry-300 text-sm mb-1">Attach files (optional):</label>
                        <input
                          type="file"
                          multiple
                          onChange={async e => {
                            const files = Array.from(e.target.files || []);
                            await handleFileUpload(files, `simFiles_${tool.id}`);
                            e.target.value = '';
                          }}
                          className="block w-full text-foundry-100 bg-foundry-700 border border-foundry-600 rounded p-2"
                        />
                        {Array.isArray(workflowData[`simFiles_${tool.id}`]) && (workflowData[`simFiles_${tool.id}`] as any[]).length > 0 && (
                          <ul className="mt-2 space-y-1 text-foundry-100 text-xs">
                            {(workflowData[`simFiles_${tool.id}`] as any[]).map((file: any, i: number) => (
                              <li key={i} className="flex items-center gap-2">
                                <span>{file.original_name || file.name}</span>
                                <button
                                  type="button"
                                  className="text-red-400 hover:text-red-200 text-xs px-2 py-1 rounded"
                                  onClick={() => {
                                    const arr = [...(workflowData[`simFiles_${tool.id}`] as any[])];
                                    arr.splice(i, 1);
                                    updateWorkflowData({ [`simFiles_${tool.id}`]: arr });
                                  }}
                                >Remove</button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div>
                    <div className="p-3 bg-foundry-800 rounded border border-foundry-600 mb-4">
                      <p className="text-foundry-400">No simulation tools defined for this template.</p>
                    </div>
                    {template.testRoute && (
                      <a
                        href={template.testRoute}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Go to Simulation / Digital Twin
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'validation-testing':
        return (
          <div className="space-y-6">
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Validation & Testing</h3>
              <p className="text-foundry-300 mb-4">Validate system against requirements and perform testing.</p>
              
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-foundry-100">Validation Matrix</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-foundry-700 text-foundry-100">
                    <thead>
                      <tr className="bg-foundry-800">
                        <th className="border px-3 py-2 text-left">Requirement</th>
                        <th className="border px-3 py-2 text-left">Validation Method</th>
                        <th className="border px-3 py-2 text-left">Status</th>
                        <th className="border px-3 py-2 text-left">Notes</th>
                        <th className="border px-3 py-2 text-left">Files</th>
                      </tr>
                    </thead>
                    <tbody>
                      {template.inputs.map((input, index) => (
                        <tr key={input.id} className="hover:bg-foundry-700">
                          <td className="border px-3 py-2">{input.name}</td>
                          <td className="border px-3 py-2">
                            <select 
                              className="bg-foundry-700 border border-foundry-600 rounded px-2 py-1 text-sm"
                              value={workflowData[`validation_method_${input.id}`] || ''}
                              onChange={(e) => updateWorkflowData({ [`validation_method_${input.id}`]: e.target.value })}
                            >
                              <option value="">Select method</option>
                              <option value="simulation">Simulation</option>
                              <option value="testing">Testing</option>
                              <option value="review">Review</option>
                              <option value="analysis">Analysis</option>
                            </select>
                          </td>
                          <td className="border px-3 py-2">
                            <select 
                              className="bg-foundry-700 border border-foundry-600 rounded px-2 py-1 text-sm"
                              value={workflowData[`validation_status_${input.id}`] || 'pending'}
                              onChange={(e) => updateWorkflowData({ [`validation_status_${input.id}`]: e.target.value })}
                            >
                              <option value="pending">Pending</option>
                              <option value="in-progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="failed">Failed</option>
                            </select>
                          </td>
                          <td className="border px-3 py-2">
                            <input
                              type="text"
                              className="w-full p-1 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 text-sm"
                              placeholder="Add notes..."
                              value={workflowData[`validation_notes_${input.id}`] || ''}
                              onChange={(e) => updateWorkflowData({ [`validation_notes_${input.id}`]: e.target.value })}
                            />
                          </td>
                          <td className="border px-3 py-2">
                            {/* Multi-file upload for validation */}
                            <input
                              type="file"
                              multiple
                              onChange={async e => {
                                const files = Array.from(e.target.files || []);
                                await handleFileUpload(files, `validationFiles_${input.id}`);
                                e.target.value = '';
                              }}
                              className="block w-full text-foundry-100 bg-foundry-700 border border-foundry-600 rounded p-1 mb-1"
                            />
                            {Array.isArray(workflowData[`validationFiles_${input.id}`]) && (workflowData[`validationFiles_${input.id}`] as any[]).length > 0 && (
                              <ul className="space-y-1 text-foundry-100 text-xs">
                                {(workflowData[`validationFiles_${input.id}`] as any[]).map((file: any, i: number) => (
                                  <li key={i} className="flex items-center gap-2">
                                    <span>{file.original_name || file.name}</span>
                                    <button
                                      type="button"
                                      className="text-red-400 hover:text-red-200 text-xs px-2 py-1 rounded"
                                      onClick={() => {
                                        const arr = [...(workflowData[`validationFiles_${input.id}`] as any[])];
                                        arr.splice(i, 1);
                                        updateWorkflowData({ [`validationFiles_${input.id}`]: arr });
                                      }}
                                    >Remove</button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        );

      case 'deployment-integration':
        return (
          <div className="space-y-6">
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Deployment & Integration</h3>
              <p className="text-foundry-300 mb-4">Deploy and integrate system components.</p>
              
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-foundry-100">Deployment Checklist</h4>
                <div className="space-y-3">
                  {template.pipelineStages.map((stage, index) => (
                    <div key={stage.id} className="p-3 bg-foundry-800 rounded border border-foundry-600 mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-foundry-100">{stage.name}</div>
                        <span className="w-6 h-6 bg-accent-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                          {stage.order}
                        </span>
                      </div>
                      <div className="text-sm text-foundry-400 mb-2">{stage.description}</div>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div><strong className="text-foundry-300">Tools:</strong> {stage.tools.join(', ')}</div>
                        <div><strong className="text-foundry-300">Outputs:</strong> {stage.outputs.join(', ')}</div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id={`deploy_${stage.id}`}
                          checked={workflowData[`deploy_${stage.id}`] || false}
                          onChange={(e) => updateWorkflowData({ [`deploy_${stage.id}`]: e.target.checked })}
                          className="w-4 h-4 text-accent-600 bg-foundry-700 border-foundry-600 rounded focus:ring-accent-500"
                        />
                        <label htmlFor={`deploy_${stage.id}`} className="text-foundry-300">Deployment completed</label>
                      </div>
                      <div className="mt-2">
                        <textarea
                          placeholder="Add deployment notes..."
                          className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 text-sm"
                          rows={2}
                          value={workflowData[`deploy_notes_${stage.id}`] || ''}
                          onChange={(e) => updateWorkflowData({ [`deploy_notes_${stage.id}`]: e.target.value })}
                        />
                      </div>
                      {/* Multi-file upload for deployment */}
                      <div className="mt-4">
                        <label className="block text-foundry-300 text-sm mb-1">Attach files (optional):</label>
                        <input
                          type="file"
                          multiple
                          onChange={e => {
                            const files = Array.from(e.target.files || []);
                            const prev = workflowData[`deployFiles_${stage.id}`] || [];
                            updateWorkflowData({ [`deployFiles_${stage.id}`]: prev.concat(files) });
                            e.target.value = '';
                          }}
                          className="block w-full text-foundry-100 bg-foundry-700 border border-foundry-600 rounded p-2"
                        />
                        {Array.isArray(workflowData[`deployFiles_${stage.id}`]) && (workflowData[`deployFiles_${stage.id}`] as File[]).length > 0 && (
                          <ul className="mt-2 space-y-1 text-foundry-100 text-xs">
                            {(workflowData[`deployFiles_${stage.id}`] as File[]).map((file: File, i: number) => (
                              <li key={i} className="flex items-center gap-2">
                                <span>{file.name}</span>
                                <button
                                  type="button"
                                  className="text-red-400 hover:text-red-200 text-xs px-2 py-1 rounded"
                                  onClick={() => {
                                    const arr = [...(workflowData[`deployFiles_${stage.id}`] as File[])];
                                    arr.splice(i, 1);
                                    updateWorkflowData({ [`deployFiles_${stage.id}`]: arr });
                                  }}
                                >Remove</button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'completion':
        return (
          <div className="space-y-6">
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Workflow Completion</h3>
              <p className="text-foundry-300 mb-4">Review results and generate documentation.</p>
              
              <div className="space-y-4">
                <div className="bg-green-600/20 border border-green-600 rounded-lg p-4">
                  <h4 className="text-md font-semibold text-green-400 mb-2">✓ Workflow Completed Successfully</h4>
                  <p className="text-green-300 text-sm">All MBSE process steps have been completed for the {template.title} template.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-foundry-800 rounded-lg p-4">
                    <h4 className="text-md font-semibold text-foundry-100 mb-2">Summary</h4>
                    <div className="space-y-2 text-sm">
                      <div><strong className="text-foundry-300">Template:</strong> {template.title}</div>
                      <div><strong className="text-foundry-300">Requirements:</strong> {template.inputs.length} defined</div>
                      <div><strong className="text-foundry-300">Outputs:</strong> {template.outputs.length} designed</div>
                      <div><strong className="text-foundry-300">Stages:</strong> {template.pipelineStages.length} completed</div>
                    </div>
                  </div>
                  
                  <div className="bg-foundry-800 rounded-lg p-4">
                    <h4 className="text-md font-semibold text-foundry-100 mb-2">Next Steps</h4>
                    <ul className="space-y-1 text-sm text-foundry-300">
                      <li>• Review generated documentation</li>
                      <li>• Export SysML diagrams</li>
                      <li>• Share results with stakeholders</li>
                      <li>• Plan implementation phase</li>
                    </ul>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      // Export workflow data as JSON
                      const workflowExport = {
                        template: template,
                        workflowData: workflowData,
                        completedAt: new Date().toISOString()
                      };
                      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(workflowExport, null, 2));
                      const downloadAnchorNode = document.createElement('a');
                      downloadAnchorNode.setAttribute('href', dataStr);
                      downloadAnchorNode.setAttribute('download', `${template.title.replace(/\s+/g, '_')}_workflow.json`);
                      document.body.appendChild(downloadAnchorNode);
                      downloadAnchorNode.click();
                      downloadAnchorNode.remove();
                    }}
                    className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                  >
                    Export Workflow Data
                  </button>
                                     <button
                     onClick={() => {
                       // Handle SysML diagram generation here
                       console.log('Generate SysML diagrams for template:', template.title);
                     }}
                     className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                   >
                     Generate SysML Diagrams
                   </button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-foundry-900 border border-foundry-700 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-foundry-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foundry-100">MBSE Workflow: {template.title}</h2>
            <button onClick={onClose} className="text-foundry-400 hover:text-foundry-200">✕</button>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-foundry-700 rounded-full h-2 mb-4">
            <div 
              className="bg-accent-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          
          {/* Workflow Steps */}
          <div className="flex items-center space-x-2 overflow-x-auto">
            {workflowSteps.map((step, index) => {
              const isAccessible = canAccessWorkflowStep(step.id as WorkflowStep);
              const isCompleted = completedWorkflowSteps.has(step.id as WorkflowStep);
              const isCurrent = currentStep === step.id;
              
              return (
                <React.Fragment key={step.id}>
                  <div
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all whitespace-nowrap ${
                      isCurrent
                        ? 'bg-accent-600 text-white'
                        : isCompleted
                        ? 'bg-accent-500/20 text-accent-400'
                        : isAccessible
                        ? 'bg-foundry-700 text-foundry-300 hover:bg-foundry-600 cursor-pointer'
                        : 'bg-foundry-700 text-foundry-500 cursor-not-allowed opacity-50'
                    }`}
                    onClick={() => isAccessible && navigateToWorkflowStep(step.id as WorkflowStep)}
                    title={!isAccessible ? 'Complete previous steps first' : step.description}
                  >
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                      isCompleted ? 'bg-green-500 text-white' : 'bg-current'
                    }`}>
                      {isCompleted ? '✓' : index + 1}
                    </span>
                    <span className="hidden md:block">{step.title}</span>
                  </div>
                  {index < workflowSteps.length - 1 && (
                    <div className={`w-4 h-px ${
                      isCompleted ? 'bg-accent-400' : 'bg-foundry-600'
                    }`}></div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {renderWorkflowStep()}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-foundry-700 flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 'template-selection'}
            className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
            >
              Close
            </button>
            {currentStep !== 'completion' && (
              <button
                onClick={nextStep}
                className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper to merge and deduplicate templates by id
function mergeDedupTemplates(...templateArrays: Template[][]): Template[] {
  const map = new Map<string, Template>();
  for (const arr of templateArrays) {
    for (const tpl of arr) {
      if (!map.has(tpl.id)) {
        map.set(tpl.id, tpl);
      }
    }
  }
  return Array.from(map.values());
}

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>(
    mergeDedupTemplates(normalizedExistingTemplates, exampleTemplates)
  );
  const [currentStep, setCurrentStep] = useState<WizardStep>('type');
  const [showWizard, setShowWizard] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  
  // Add workflow modal state
  const [showWorkflow, setShowWorkflow] = useState(false);
  const [selectedWorkflowTemplate, setSelectedWorkflowTemplate] = useState<Template | null>(null);
  
  // Engineering Analysis Type options
  const simulationTypes = [
    { id: 'cfd-aerodynamics', name: '🌪️ Computational Fluid Dynamics - Aerodynamics', description: 'Airflow analysis, drag coefficients, lift forces', category: 'cfd' },
    { id: 'cfd-thermal', name: '🔥 CFD Thermal Analysis', description: 'Heat transfer, thermal management, cooling systems', category: 'cfd' },
    { id: 'cfd-multiphase', name: '💧 CFD Multiphase Flow', description: 'Liquid-gas interactions, cavitation, mixing', category: 'cfd' },
    { id: 'fea-structural', name: '🏗️ Finite Element Analysis - Structural', description: 'Stress analysis, deformation, fatigue testing', category: 'fea' },
    { id: 'fea-vibration', name: '📳 FEA Vibration Analysis', description: 'Modal analysis, harmonic response, transient dynamics', category: 'fea' },
    { id: 'fea-thermal', name: '🌡️ FEA Thermal Analysis', description: 'Thermal stress, heat conduction, thermal expansion', category: 'fea' },
    { id: 'multiphysics', name: '⚡ Multiphysics Simulation', description: 'Coupled CFD-FEA, fluid-structure interaction', category: 'multiphysics' },
    { id: 'electromagnetic', name: '⚡ Electromagnetic Analysis', description: 'EM field simulation, antenna design, EMC testing', category: 'electromagnetic' },
    { id: 'acoustic', name: '🔊 Acoustic Analysis', description: 'Sound propagation, noise reduction, acoustic optimization', category: 'acoustic' },
    { id: 'optimization', name: '🎯 Design Optimization', description: 'Topology optimization, shape optimization, parameter studies', category: 'optimization' },
    { id: 'reliability', name: '🛡️ Reliability Analysis', description: 'Monte Carlo simulation, failure analysis, safety factors', category: 'reliability' },
    { id: 'material-science', name: '🧪 Material Science Simulation', description: 'Material properties, phase transitions, microstructure', category: 'materials' },
    { id: 'custom-analysis', name: '⚙️ Custom Engineering Analysis', description: 'Specialized simulation requirements', category: 'custom' }
  ];

  // Wizard state
  const defaultWizardData: Template = {
    id: '',
    title: '',
    description: '',
    useCase: '',
    technologies: defaultTechnologies.map(t => ({ ...t, selected: false })),
    mbseProcess: null,
    simulationType: null,
    selectedLocation: null,
    pipelineStages: [],
    inputs: [],
    outputs: [],
    simulationTools: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'draft',
    category: '',
    testConfig: undefined,
    testRoute: undefined
  };

  const [wizardData, setWizardData] = useState<Template>({ ...defaultWizardData });

  const steps: { id: WizardStep; title: string; description: string }[] = [
    { id: 'type', title: 'Engineering Analysis Type', description: 'Select engineering analysis type' },
    { id: 'location', title: 'Location', description: 'Select a testing location' },
    { id: 'review', title: 'Review', description: 'Review and save template' }
  ];

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreateTemplate = () => {
    setWizardData({ ...defaultWizardData });
    setCurrentStep('type');
    setCompletedSteps(new Set());
    setShowWizard(true);
    setEditingTemplate(null);
  };

  const navigate = useNavigate();

  const handleEditTemplate = (template: Template) => {
    // Edit template functionality - removed MBSE Thread Overview navigation
    setEditingTemplate(template);
    setWizardData(template);
    setCurrentStep('type');
    setShowWizard(true);
  };

  const handleSaveTemplate = () => {
    const newTemplate: Template = {
      ...defaultWizardData,
      ...wizardData,
      id: editingTemplate?.id || `template-${Date.now()}`,
      createdAt: editingTemplate?.createdAt || new Date(),
      updatedAt: new Date()
    };
    if (editingTemplate) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? newTemplate : t));
    } else {
      setTemplates([...templates, newTemplate]);
    }
    setShowWizard(false);
    setEditingTemplate(null);
    setWizardData({ ...defaultWizardData });
  };

  const updateWizardData = (updates: Partial<Template>) => {
    setWizardData(prev => ({ ...prev, ...updates }));
  };

  const toggleTechnology = (techId: string) => {
    const updatedTechnologies = wizardData.technologies?.map(tech =>
      tech.id === techId ? { ...tech, selected: !tech.selected } : tech
    ) || [];
    updateWizardData({ technologies: updatedTechnologies });
  };

  const selectMBSEProcess = (processId: string) => {
    const process = defaultMBSEProcesses.find(p => p.id === processId);
    updateWizardData({ mbseProcess: process || null });
  };

  const selectSimulationType = (typeId: string) => {
    const type = simulationTypes.find(t => t.id === typeId);
    updateWizardData({ 
      simulationType: type || null,
      selectedLocation: null // Clear any previously selected location
    });
  };

  // Get testing locations for each simulation type
  const getTestingLocations = (simulationTypeId: string): TestingLocation[] => {
    const genericTestbed: TestingLocation = {
      id: 'generic-testbed',
      name: 'Generic Testbed',
      location: 'Virtual Orbit',
      description: 'A generic, configurable testbed in space for simulation and MBSE workflows.',
      specialties: ['General Testing', 'Simulation', 'MBSE', 'Orbital'],
      coordinates: { lat: 0, lng: 0 },
    };
    const locations: { [key: string]: TestingLocation[] } = {
      'defense': [
        {
          id: 'yuma-proving-ground',
          name: 'Yuma Proving Ground',
          location: 'Yuma, AZ',
          description: 'Large-scale UAV and missile systems testing facility',
          specialties: ['UAV Testing', 'Missile Systems', 'Large-scale Testing'],
          coordinates: { lat: 32.8, lng: -114.6 }
        },
        {
          id: 'eglin-air-force-base',
          name: 'Eglin Air Force Base',
          location: 'Fort Walton Beach, FL',
          description: 'Radar, weapons integration, and environmental testing',
          specialties: ['Radar Systems', 'Weapons Integration', 'Environmental Testing'],
          coordinates: { lat: 30.5, lng: -86.5 }
        },
        {
          id: 'white-sands-missile-range',
          name: 'White Sands Missile Range',
          location: 'White Sands, NM',
          description: 'Integrated system tests for missiles and sensors',
          specialties: ['Missile Testing', 'Sensor Integration', 'System Integration'],
          coordinates: { lat: 32.4, lng: -106.4 }
        },
        {
          id: 'aberdeen-proving-ground',
          name: 'Aberdeen Proving Ground',
          location: 'Aberdeen, MD',
          description: 'C4ISR and electronic warfare systems testing',
          specialties: ['C4ISR', 'Electronic Warfare', 'Command & Control'],
          coordinates: { lat: 39.5, lng: -76.1 }
        }
      ],
      'aerospace': [
        {
          id: 'nasa-goddard',
          name: 'NASA Goddard Space Flight Center',
          location: 'Greenbelt, MD',
          description: 'Integration, thermal vacuum, EMI/EMC testing',
          specialties: ['Space Integration', 'Thermal Vacuum', 'EMI/EMC'],
          coordinates: { lat: 38.9, lng: -76.8 }
        },
        {
          id: 'vandenberg-space-force-base',
          name: 'Vandenberg Space Force Base',
          location: 'Lompoc, CA',
          description: 'Launch qualification and preparation',
          specialties: ['Launch Qualification', 'Space Launch', 'Military Space'],
          coordinates: { lat: 34.6, lng: -120.6 }
        },
        {
          id: 'spacex-starbase',
          name: 'SpaceX Starbase',
          location: 'Boca Chica, TX',
          description: 'Commercial launch integration and testing',
          specialties: ['Commercial Launch', 'Rocket Testing', 'Space Integration'],
          coordinates: { lat: 25.9, lng: -97.2 }
        },
        {
          id: 'aerospace-corporation',
          name: 'Aerospace Corporation',
          location: 'El Segundo, CA',
          description: 'Constellation-level simulations and hardware testing',
          specialties: ['Constellation Simulation', 'Hardware Testing', 'Space Systems'],
          coordinates: { lat: 33.9, lng: -118.4 }
        }
      ],
      'medical': [
        {
          id: 'fda-testing-labs',
          name: 'FDA-recognized Testing Labs',
          location: 'Various Locations',
          description: 'Intertek, UL, or TÜV SÜD medical device testing',
          specialties: ['Medical Device Testing', 'FDA Compliance', 'Safety Testing'],
          coordinates: { lat: 38.9, lng: -77.0 }
        },
        {
          id: 'nih-clinical-center',
          name: 'NIH Clinical Center',
          location: 'Bethesda, MD',
          description: 'Clinical environment simulation and testing',
          specialties: ['Clinical Testing', 'Medical Simulation', 'Patient Safety'],
          coordinates: { lat: 38.9, lng: -77.1 }
        },
        {
          id: 'battelle-medical',
          name: 'Battelle Medical Device Testing',
          location: 'Columbus, OH',
          description: 'Failure mode and risk analysis laboratories',
          specialties: ['Risk Analysis', 'Failure Mode Testing', 'Medical Safety'],
          coordinates: { lat: 39.9, lng: -83.0 }
        },
        {
          id: 'oem-cleanrooms',
          name: 'OEM Cleanrooms',
          location: 'Device Manufacturer Facilities',
          description: 'In-house validation under ISO 13485 standards',
          specialties: ['ISO 13485', 'Cleanroom Testing', 'Manufacturing Validation'],
          coordinates: { lat: 40.7, lng: -74.0 }
        }
      ],
      'robotics': [
        {
          id: 'manufacturing-innovation',
          name: 'Manufacturing Innovation Institutes',
          location: 'Chicago, IL (MxD)',
          description: 'Advanced manufacturing and robotics testing',
          specialties: ['Manufacturing Robotics', 'Industrial Automation', 'Smart Manufacturing'],
          coordinates: { lat: 41.8, lng: -87.6 }
        },
        {
          id: 'nist-robotics',
          name: 'NIST Robotic Systems Evaluation Lab',
          location: 'Gaithersburg, MD',
          description: 'Precision testing and calibration for robotic systems',
          specialties: ['Precision Testing', 'Robotic Calibration', 'Standards Development'],
          coordinates: { lat: 39.1, lng: -77.2 }
        },
        {
          id: 'factory-testbeds',
          name: 'Factory Testbeds',
          location: 'Siemens, Bosch, GE Facilities',
          description: 'Industrial automation and robotic arm testing',
          specialties: ['Industrial Automation', 'Factory Integration', 'Production Testing'],
          coordinates: { lat: 42.3, lng: -83.0 }
        },
        {
          id: 'nasa-johnson-robotics',
          name: 'NASA Johnson Space Center Robotics Lab',
          location: 'Houston, TX',
          description: 'Aerospace and autonomous robotic arm testing',
          specialties: ['Space Robotics', 'Autonomous Systems', 'Aerospace Testing'],
          coordinates: { lat: 29.6, lng: -95.1 }
        }
      ],
      'automotive': [
        {
          id: 'american-center-mobility',
          name: 'American Center for Mobility',
          location: 'Ypsilanti, MI',
          description: 'Full autonomous vehicle proving ground',
          specialties: ['AV Testing', 'Proving Ground', 'Connected Vehicles'],
          coordinates: { lat: 42.2, lng: -83.6 }
        },
        {
          id: 'mcity',
          name: 'Mcity at University of Michigan',
          location: 'Ann Arbor, MI',
          description: 'Urban driving test environment for autonomous vehicles',
          specialties: ['Urban Testing', 'AV Simulation', 'Traffic Scenarios'],
          coordinates: { lat: 42.3, lng: -83.7 }
        },
        {
          id: 'trc-ohio',
          name: 'TRC Ohio',
          location: 'East Liberty, OH',
          description: 'High-speed track and closed-course urban/rural setups',
          specialties: ['High-speed Testing', 'Closed Course', 'Rural/Urban Mix'],
          coordinates: { lat: 40.3, lng: -83.6 }
        },
        {
          id: 'arizona-proving-grounds',
          name: 'Arizona Proving Grounds',
          location: 'Phoenix, AZ',
          description: 'Desert and heat testing for autonomous vehicles',
          specialties: ['Desert Testing', 'Heat Testing', 'Waymo/TuSimple'],
          coordinates: { lat: 33.4, lng: -112.1 }
        }
      ],
      'space': [
        {
          id: 'nasa-goddard',
          name: 'NASA Goddard Space Flight Center',
          location: 'Greenbelt, MD',
          description: 'Integration, thermal vacuum, EMI/EMC testing',
          specialties: ['Space Integration', 'Thermal Vacuum', 'EMI/EMC'],
          coordinates: { lat: 38.9, lng: -76.8 }
        },
        {
          id: 'vandenberg-space-force-base',
          name: 'Vandenberg Space Force Base',
          location: 'Lompoc, CA',
          description: 'Launch qualification and preparation',
          specialties: ['Launch Qualification', 'Space Launch', 'Military Space'],
          coordinates: { lat: 34.6, lng: -120.6 }
        },
        {
          id: 'spacex-starbase',
          name: 'SpaceX Starbase',
          location: 'Boca Chica, TX',
          description: 'Commercial launch integration and testing',
          specialties: ['Commercial Launch', 'Rocket Testing', 'Space Integration'],
          coordinates: { lat: 25.9, lng: -97.2 }
        },
        {
          id: 'aerospace-corporation',
          name: 'Aerospace Corporation',
          location: 'El Segundo, CA',
          description: 'Constellation-level simulations and hardware testing',
          specialties: ['Constellation Simulation', 'Hardware Testing', 'Space Systems'],
          coordinates: { lat: 33.9, lng: -118.4 }
        }
      ],
      'space-software': [
        {
          id: 'nasa-ames',
          name: 'NASA Ames Research Center',
          location: 'Moffett Field, CA',
          description: 'Software-in-the-loop and CubeSat launch preparation',
          specialties: ['Software Testing', 'CubeSat Testing', 'Launch Prep'],
          coordinates: { lat: 37.4, lng: -122.0 }
        },
        {
          id: 'jpl',
          name: 'JPL (Jet Propulsion Laboratory)',
          location: 'Pasadena, CA',
          description: 'Autonomy testing and flight software V&V',
          specialties: ['Autonomy Testing', 'Flight Software', 'Deep Space Systems'],
          coordinates: { lat: 34.2, lng: -118.2 }
        },
        {
          id: 'mit-lincoln-lab',
          name: 'MIT Lincoln Laboratory',
          location: 'Lexington, MA',
          description: 'Satellite communications and embedded systems testing',
          specialties: ['Satellite Comms', 'Embedded Systems', 'Defense Space'],
          coordinates: { lat: 42.4, lng: -71.3 }
        },
        {
          id: 'naval-research-lab',
          name: 'Naval Research Lab (NRL)',
          location: 'Washington, DC',
          description: 'Spacecraft payload integration testing',
          specialties: ['Payload Integration', 'Military Space', 'Research Testing'],
          coordinates: { lat: 38.8, lng: -77.0 }
        }
      ],
      'mbse': [
        {
          id: 'arl',
          name: 'Army Research Laboratory',
          location: 'Adelphi, MD',
          description: 'Defense systems MBSE and modeling',
          specialties: ['Defense MBSE', 'Systems Modeling', 'Military Research'],
          coordinates: { lat: 39.0, lng: -76.9 }
        },
        {
          id: 'dugway-proving-ground',
          name: 'Dugway Proving Ground',
          location: 'Dugway, UT',
          description: 'Chemical and biological defense testing',
          specialties: ['Chemical Defense', 'Biological Testing', 'Remote Testing'],
          coordinates: { lat: 40.2, lng: -112.7 }
        },
        {
          id: 'nasa-facilities',
          name: 'NASA Facilities',
          location: 'Various Locations',
          description: 'Space systems MBSE and modeling',
          specialties: ['Space MBSE', 'NASA Standards', 'Space Modeling'],
          coordinates: { lat: 38.9, lng: -77.0 }
        },
        {
          id: 'fda-device-labs',
          name: 'FDA Device Testing Labs',
          location: 'Various Locations',
          description: 'Medical device MBSE and compliance testing',
          specialties: ['Medical MBSE', 'FDA Compliance', 'Device Testing'],
          coordinates: { lat: 38.9, lng: -77.0 }
        }
      ]
    };
    
    const typeLocations = locations[simulationTypeId] || [];
    // Always return Generic Testbed as the first location
    return [genericTestbed, ...typeLocations];
  };

  const addInput = (input: TemplateIO) => {
    updateWizardData({ inputs: [...(wizardData.inputs || []), input] });
  };

  const removeInput = (inputId: string) => {
    updateWizardData({ inputs: wizardData.inputs?.filter(i => i.id !== inputId) || [] });
  };

  const addOutput = (output: TemplateIO) => {
    updateWizardData({ outputs: [...(wizardData.outputs || []), output] });
  };

  const removeOutput = (outputId: string) => {
    updateWizardData({ outputs: wizardData.outputs?.filter(o => o.id !== outputId) || [] });
  };

  const addSimulationTool = (tool: TemplateIO) => {
    updateWizardData({ simulationTools: [...(wizardData.simulationTools || []), tool] });
  };

  const removeSimulationTool = (toolId: string) => {
    updateWizardData({ simulationTools: wizardData.simulationTools?.filter(t => t.id !== toolId) || [] });
  };

  // Export a single template as JSON
  const handleExportTemplate = (template: Template) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(template, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', `${template.title.replace(/\s+/g, '_') || 'template'}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Export all templates as JSON
  const handleExportAllTemplates = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(templates, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', `all_templates.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Import templates from JSON file
  const handleImportTemplates = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          // Importing multiple templates
          setTemplates(prev => [...prev, ...imported.map((tpl: any) => ({ ...tpl, id: `template-${Date.now()}-${Math.random()}` }))]);
        } else {
          // Importing a single template
          setTemplates(prev => [...prev, { ...imported, id: `template-${Date.now()}-${Math.random()}` }]);
        }
      } catch (err) {
        alert('Failed to import template(s): Invalid JSON format.');
      }
    };
    reader.readAsText(file);
    // Reset file input so same file can be uploaded again if needed
    e.target.value = '';
  };

  // Duplicate a template
  const handleDuplicateTemplate = (template: Template) => {
    const copy = {
      ...template,
      id: `template-${Date.now()}-${Math.random()}`,
      title: template.title + ' (Copy)',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setTemplates(prev => [...prev, copy]);
  };

  // Add state for modal
  const [ioModal, setIOModal] = useState<{ open: boolean, section: 'inputs' | 'outputs' | 'simulationTools', editIndex?: number }>({ open: false, section: 'inputs' });
  const [ioInitial, setIOInitial] = useState<TemplateIO | undefined>(undefined);

  // Handler for opening modal
  const openIOModal = (section: 'inputs' | 'outputs' | 'simulationTools', editIndex?: number) => {
    setIOInitial(editIndex !== undefined ? (wizardData[section] as TemplateIO[])[editIndex] : undefined);
    setIOModal({ open: true, section, editIndex });
  };
  const closeIOModal = () => setIOModal({ ...ioModal, open: false });

  // Handler for saving IO
  const saveIOModal = (io: TemplateIO) => {
    const section = ioModal.section;
    let arr = [...(wizardData[section] as TemplateIO[])];
    if (ioModal.editIndex !== undefined) {
      arr[ioModal.editIndex] = io;
    } else {
      arr.push(io);
    }
    updateWizardData({ [section]: arr });
    closeIOModal();
  };
  // Handler for deleting IO
  const deleteIO = (section: 'inputs' | 'outputs' | 'simulationTools', idx: number) => {
    const arr = [...(wizardData[section] as TemplateIO[])];
    arr.splice(idx, 1);
    updateWizardData({ [section]: arr });
  };

  const [showSysML, setShowSysML] = useState(false);

  const renderStep = () => {
    if (currentStep === 'type') {
      return (
        <div>
          <h3 className="text-lg font-semibold text-foundry-100 mb-4">Select Engineering Analysis Type</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {simulationTypes.map(type => (
              <button
                key={type.id}
                className={`p-4 rounded-lg border transition-all text-left ${
                  wizardData.simulationType?.id === type.id
                    ? 'border-accent-600 bg-accent-600/10 text-accent-200'
                    : 'border-foundry-700 bg-foundry-800 text-foundry-100 hover:border-accent-600'
                }`}
                onClick={() => selectSimulationType(type.id)}
              >
                <div className="font-bold text-lg mb-1">{type.name}</div>
                <div className="text-sm text-foundry-300">{type.description}</div>
              </button>
            ))}
          </div>
          {wizardData.simulationType && (
            <div className="mt-4 text-foundry-200">
              <strong>Selected:</strong> {wizardData.simulationType.name}
            </div>
          )}
        </div>
      );
    }
    if (currentStep === 'location') {
      const locations = wizardData.simulationType ? getTestingLocations(wizardData.simulationType.id) : [];
      const cesiumLocations = locations.map(loc => ({
        id: loc.id,
        name: loc.name,
        coordinates: {
          latitude: loc.coordinates?.lat || 0,
          longitude: loc.coordinates?.lng || 0,
          altitude: 0
        },
        description: loc.description,
        testType: 'environmental' as 'environmental',
        facility: loc.name,
        status: 'active' as 'active',
        testCases: [],
        environment: {} as any,
        capabilities: loc.specialties || [],
        milStdCompliance: { milStd810h: false, milStd461g: false, otherStandards: [] }
      }));
      const selectedCesiumLocation = cesiumLocations.find(l => l.id === wizardData.selectedLocation?.id) || null;
      return (
        <div>
          <h3 className="text-lg font-semibold text-foundry-100 mb-4">Select Testing Location</h3>
          <div className="flex flex-col items-center w-full">
            {/* Larger Cesium Map */}
            <div style={{ width: '100%', maxWidth: 640 }}>
              <CesiumMap
                selectedLocation={selectedCesiumLocation}
                width={640}
                height={400}
              />
            </div>
            <div className="text-xs text-foundry-400 mt-2 mb-8">(Select a location from the dropdown below. The map will update to show your selection.)</div>
            {/* Dropdown for locations */}
            <select
              className="w-full max-w-md p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 mb-4"
              style={{ marginTop: '1.5rem' }}
              value={wizardData.selectedLocation?.id || ''}
              onChange={e => {
                const loc = locations.find(l => l.id === e.target.value);
                if (loc) updateWizardData({ selectedLocation: loc });
              }}
            >
              <option value="" disabled>Select a location...</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.location})
                </option>
              ))}
            </select>
            {/* Show selected location details */}
            {wizardData.selectedLocation && (
              <div className="w-full max-w-md bg-foundry-800 border border-foundry-700 rounded p-3 mb-2">
                <div className="font-bold text-accent-200 mb-1">{wizardData.selectedLocation.name}</div>
                <div className="text-sm text-foundry-300 mb-1">{wizardData.selectedLocation.location}</div>
                <div className="text-xs text-foundry-400 mb-1">{wizardData.selectedLocation.description}</div>
                {wizardData.selectedLocation.specialties && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {wizardData.selectedLocation.specialties.map(s => (
                      <span key={s} className="px-2 py-1 bg-foundry-700 text-foundry-300 text-xs rounded">{s}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }
    if (currentStep === 'review') {
      return (
        <div>
          <h3 className="text-lg font-semibold text-foundry-100 mb-4">Review Template</h3>
          <div className="space-y-3">
            <div><strong>Simulation/MBSE Type:</strong> {wizardData.simulationType?.name}</div>
            <div><strong>Location:</strong> {wizardData.selectedLocation?.name} ({wizardData.selectedLocation?.location})</div>
          </div>
          {/* Add more summary fields as needed */}
        </div>
      );
    }
    return null;
  };

  const canProceed = () => {
    if (currentStep === 'type') return !!wizardData.simulationType;
    if (currentStep === 'location') return !!wizardData.selectedLocation;
    return true;
  };

  // Track completed steps to control navigation
  const [completedSteps, setCompletedSteps] = useState<Set<WizardStep>>(new Set());

  // Check if a step can be accessed
  const canAccessStep = (stepId: WizardStep) => {
    const stepIndex = steps.findIndex(s => s.id === stepId);
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (stepIndex <= currentIndex) return true;
    if (stepIndex === currentIndex + 1) return canProceed();
    for (let i = 0; i < stepIndex; i++) {
      if (!completedSteps.has(steps[i].id)) return false;
    }
    return true;
  };

  // Navigate to a specific step with validation
  const navigateToStep = (stepId: WizardStep) => {
    if (canAccessStep(stepId)) setCurrentStep(stepId);
  };

  const nextStep = () => {
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (currentIndex < steps.length - 1 && canProceed()) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setCurrentStep(steps[currentIndex + 1].id);
    }
  };

  const prevStep = () => {
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) setCurrentStep(steps[currentIndex - 1].id);
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);

  const categories = ['all', 'simulation', 'analysis', 'testing', 'validation', 'mbse', 'space', 'software', 'robotics', 'medical', 'custom'];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const duplicateTemplate = (template: Template) => {
    const newTemplate: Template = {
      ...template,
      id: Date.now().toString(),
      title: `${template.title} (Copy)`,
      createdAt: new Date(),
      status: 'draft' as const
    };
    setTemplates([...templates, newTemplate]);
  };

  const validateTemplate = (template: Template) => {
    const errors = [];
    if (!template.title) errors.push('Title is required');
    if (!template.inputs || template.inputs.length === 0) errors.push('At least one input is required');
    if (!template.outputs || template.outputs.length === 0) errors.push('At least one output is required');
    if (!template.pipelineStages || template.pipelineStages.length === 0) errors.push('At least one pipeline stage is required');
    return errors;
  };

  // Add state and handlers at the top-level of the component
  const [renamingTemplateId, setRenamingTemplateId] = useState<string | null>(null);
  const [renamingTitle, setRenamingTitle] = useState<string>("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleRenameTemplate = (id: string, newTitle: string) => {
    setTemplates(templates => templates.map(t => t.id === id ? { ...t, title: newTitle, updatedAt: new Date() } : t));
    setRenamingTemplateId(null);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates => templates.filter(t => t.id !== id));
    setDeleteConfirmId(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-foundry-100">Projects</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
              className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
            >
              {showAdvancedFeatures ? 'Hide' : 'Show'} Advanced Features
            </button>
            <button
              onClick={() => setShowWizard(true)}
              className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
            >
              Create Template
            </button>
          </div>
        </div>

        {showAdvancedFeatures && (
          <div className="bg-foundry-800 p-4 rounded-lg space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foundry-100 mb-2">Search</label>
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foundry-100 mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foundry-100 mb-2">Status</label>
                <select className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100">
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => {
            const validationErrors = validateTemplate(template);
            return (
              <div key={template.id} className="bg-foundry-800 border border-foundry-700 rounded-lg p-4 hover:border-foundry-600 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-foundry-100">{template.title}</h3>
                  <div className="flex gap-1">
                    {validationErrors.length === 0 && (
                      <span className="px-2 py-1 bg-green-600 text-white text-xs rounded">Valid</span>
                    )}
                    {validationErrors.length > 0 && (
                      <span className="px-2 py-1 bg-red-600 text-white text-xs rounded" title={validationErrors.join(', ')}>
                        {validationErrors.length} Error{validationErrors.length > 1 ? 's' : ''}
                      </span>
                    )}
                    <span className={`px-2 py-1 text-xs rounded ${
                      template.status === 'active' ? 'bg-green-600 text-white' :
                      template.status === 'draft' ? 'bg-yellow-600 text-white' :
                      'bg-gray-600 text-white'
                    }`}>
                      {template.status}
                    </span>
                  </div>
                </div>
                
                <p className="text-foundry-300 text-sm mb-3">{template.description}</p>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {template.category && (
                    <span className="px-2 py-1 bg-foundry-700 text-foundry-300 text-xs rounded">
                      {template.category}
                    </span>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setSelectedWorkflowTemplate(template);
                      setShowWorkflow(true);
                    }}
                    className="flex-1 px-3 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                    title="Start MBSE Workflow"
                  >
                    Start Workflow
                  </button>
                  <button
                    onClick={() => handleEditTemplate(template)}
                    className="px-3 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                    title="Edit Template"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setShowSysML(true)}
                    className="px-3 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                    title="Generate SysML Diagrams"
                  >
                    SysML
                  </button>
                  <button
                    onClick={() => handleDuplicateTemplate(template)}
                    className="px-3 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                    title="Duplicate Template"
                  >
                    Copy
                  </button>
                  <button
                    onClick={() => {
                      window.location.href = `/live-simulation?template=${encodeURIComponent(template.id)}`;
                    }}
                    className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                    title="Launch Simulation"
                    style={{ minWidth: 0, flex: '1 1 auto' }}
                  >
                    Launch Simulation
                  </button>
                  {/* Rename Button */}
                  <button
                    onClick={() => {
                      setRenamingTemplateId(template.id);
                      setRenamingTitle(template.title);
                    }}
                    className="px-3 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                    title="Rename Template"
                  >
                    Rename
                  </button>
                  {/* Delete Button */}
                  <button
                    onClick={() => {
                      setDeleteConfirmId(template.id);
                    }}
                    className="px-3 py-2 bg-red-700 text-white rounded hover:bg-red-800"
                    title="Delete Template"
                  >
                    Delete
                  </button>
                </div>
                {/* Inline Rename Input */}
                {renamingTemplateId === template.id ? (
                  <div className="mt-2 flex gap-2">
                    <input
                      className="px-2 py-1 rounded bg-foundry-900 border border-foundry-600 text-foundry-100"
                      value={renamingTitle}
                      autoFocus
                      onChange={e => setRenamingTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          handleRenameTemplate(template.id, renamingTitle);
                        } else if (e.key === 'Escape') {
                          setRenamingTemplateId(null);
                        }
                      }}
                    />
                    <button
                      className="px-2 py-1 bg-accent-600 text-white rounded hover:bg-accent-700"
                      onClick={() => handleRenameTemplate(template.id, renamingTitle)}
                    >
                      Save
                    </button>
                    <button
                      className="px-2 py-1 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                      onClick={() => setRenamingTemplateId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : null}
                {/* Delete Confirmation Dialog */}
                {deleteConfirmId === template.id && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-6">
                      <h2 className="text-lg font-bold text-foundry-100 mb-4">Confirm Delete</h2>
                      <p className="text-foundry-300 mb-4">Are you sure you want to delete the template "{template.title}"?</p>
                      <div className="flex gap-4">
                        <button
                          className="px-4 py-2 bg-red-700 text-white rounded hover:bg-red-800"
                          onClick={() => handleDeleteTemplate(template.id)}
                        >
                          Delete
                        </button>
                        <button
                          className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                          onClick={() => setDeleteConfirmId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Template Wizard Modal */}
      {showWizard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-foundry-800 border border-foundry-700 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-foundry-700">
              {/* Highlighted card for editing */}
              {editingTemplate && (
                <div className="mb-4 p-4 rounded-lg border-2 border-accent-600 bg-foundry-900 shadow-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-1 bg-accent-600 text-white text-xs rounded">Editing</span>
                    <span className="text-lg font-bold text-accent-200">{editingTemplate.title}</span>
                  </div>
                  <div className="text-foundry-300 text-sm mb-1">{editingTemplate.description}</div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {editingTemplate.category && (
                      <span className="px-2 py-1 bg-foundry-700 text-foundry-300 rounded">{editingTemplate.category}</span>
                    )}
                    {editingTemplate.status && (
                      <span className={`px-2 py-1 rounded ${
                        editingTemplate.status === 'active' ? 'bg-green-600 text-white' :
                        editingTemplate.status === 'draft' ? 'bg-yellow-600 text-white' :
                        'bg-gray-600 text-white'
                      }`}>
                        {editingTemplate.status}
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foundry-100">
                  {editingTemplate ? 'Edit Template' : 'Create New Template'}
                </h2>
                <button
                  onClick={() => setShowWizard(false)}
                  className="text-foundry-400 hover:text-foundry-200"
                >
                  ✕
                </button>
              </div>
              {/* Breadcrumb Steps */}
              <div className="flex items-center space-x-2">
                {steps.map((step, index) => {
                  const isAccessible = canAccessStep(step.id as WizardStep);
                  const isCompleted = completedSteps.has(step.id as WizardStep);
                  const isCurrent = currentStep === step.id;
                  
                  return (
                    <React.Fragment key={step.id}>
                      <div
                        className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
                          isCurrent
                            ? 'bg-accent-600 text-white'
                            : isCompleted
                            ? 'bg-accent-500/20 text-accent-400'
                            : isAccessible
                            ? 'bg-foundry-700 text-foundry-300 hover:bg-foundry-600 cursor-pointer'
                            : 'bg-foundry-700 text-foundry-500 cursor-not-allowed opacity-50'
                        }`}
                        onClick={() => isAccessible && navigateToStep(step.id as WizardStep)}
                        title={!isAccessible ? 'Complete previous steps first' : step.description}
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                          isCompleted ? 'bg-green-500 text-white' : 'bg-current'
                        }`}>
                          {isCompleted ? '✓' : index + 1}
                        </span>
                        <span className="hidden md:block">{step.title}</span>
                      </div>
                      {index < steps.length - 1 && (
                        <div className={`w-4 h-px ${
                          isCompleted ? 'bg-accent-400' : 'bg-foundry-600'
                        }`}></div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {renderStep()}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-foundry-700 flex justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 'type'}
                className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowWizard(false)}
                  className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                >
                  Cancel
                </button>
                {currentStep === 'review' ? (
                  <button
                    onClick={handleSaveTemplate}
                    className="px-6 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 font-semibold"
                  >
                    Save Template
                  </button>
                ) : (
                  <button
                    onClick={nextStep}
                    disabled={!canProceed()}
                    className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Input/Output/Simulation Tool Modal */}
      {ioModal.open && (
        <IOEditModal
          open={ioModal.open}
          onClose={closeIOModal}
          onSave={saveIOModal}
          initial={ioInitial}
        />
      )}

      {/* MBSE Workflow Modal */}
      {showWorkflow && selectedWorkflowTemplate && (
        <MBSEWorkflowModal
          open={showWorkflow}
          onClose={() => {
            setShowWorkflow(false);
            setSelectedWorkflowTemplate(null);
          }}
          template={selectedWorkflowTemplate}
        />
      )}
    </div>
  );
}