import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Settings, 
  Play, 
  Save, 
  Upload, 
  Download, 
  Eye, 
  MapPin, 
  Shield, 
  Zap, 
  Thermometer,
  Radio,
  Camera,
  Target,
  Clock,
  Calendar,
  Users,
  FileText,
  Layers,
  Globe,
  Sun,
  Moon,
  Cloud,
  Wind,
  Droplets,
  Mountain,
  Trees,
  Building,
  Car,
  Plane,
  Ship,
  Rocket,
  AlertTriangle,
  CheckCircle,
  X,
  Plus,
  Minus,
  RotateCcw,
  Snowflake
} from 'lucide-react'

import axios from 'axios';
import CesiumMap from '../components/CesiumMap';
import { testLocations } from '../data/testLocations';
// --- Import simulationEnvironments and SimulationTool from DigitalTwinTest page ---
import { simulationEnvironments, SimulationEnvironment, SimulationTool } from './DigitalTwinTest';
import { exampleTemplates, existingTemplates, Template } from './Templates';
import { useLocation } from 'react-router-dom';
import { useMemo } from 'react';
import { TestLocation } from '../types/locations';

interface ScenarioStep {
  id: string
  name: string
  description: string
  completed: boolean
  current: boolean
}



interface ThreatActor {
  id: string
  name: string
  type: 'rpg' | 'ied' | 'uas' | 'tank' | 'artillery' | 'aircraft' | 'missile' | 'sniper' | 'mortar'
  description: string
  classification: string
  threatLevel: 'low' | 'medium' | 'high' | 'critical'
  technicalSpecs: {
    range: {
      effective: number // meters
      maximum: number // meters
      minimum: number // meters
    }
    accuracy: {
      circularErrorProbable: number // meters
      probabilityOfHit: number // %
      dispersion: number // degrees
    }
    payload: {
      type: string
      weight: number // kg
      explosiveEquivalent: number // kg TNT
      penetration: number // mm RHA
    }
    mobility: {
      speed: number // km/h
      maneuverability: string
      terrainLimitations: string[]
    }
    detection: {
      radarCrossSection: number // m²
      infraredSignature: number // W/sr
      acousticSignature: number // dB
      visualSignature: string
    }
    countermeasures: {
      jammingResistance: number // %
      decoySusceptibility: number // %
      hardKillSusceptibility: number // %
    }
  }
  operationalCharacteristics: {
    doctrine: string
    tactics: string[]
    coordination: string
    sustainability: string
  }
  environmentalFactors: {
    weatherLimitations: string[]
    terrainEffectiveness: Record<string, number> // terrain type -> effectiveness %
    timeOfDayEffectiveness: Record<string, number> // time -> effectiveness %
  }
}

interface Stressor {
  id: string
  name: string
  type: 'impact' | 'thermal' | 'electromagnetic' | 'cyber' | 'environmental' | 'vibration' | 'radiation' | 'chemical' | 'defense'
  description: string
  classification: string
  parameters: {
    intensity: {
      value: number
      unit: string
      range: { min: number; max: number }
    }
    duration: {
      value: number
      unit: string
      continuous: boolean
    }
    frequency?: {
      value: number
      unit: string
      spectrum?: string[]
    }
    temperature?: {
      value: number
      unit: string
      gradient?: number
    }
    pressure?: {
      value: number
      unit: string
      variation?: number
    }
    electromagnetic?: {
      frequency: number
      power: number
      polarization: string
      modulation?: string
    }
    cyber?: {
      attackType: string
      payloadSize: number
      encryptionLevel: number
      persistence: boolean
    }
  }
  effects: {
    primary: string[]
    secondary: string[]
    cumulative: string[]
  }
  mitigation: {
    countermeasures: string[]
    effectiveness: number // %
    requirements: string[]
  }
}

const scenarioSteps: ScenarioStep[] = [
  { id: 'system', name: 'Select System', description: 'Choose vehicle and subsystem', completed: false, current: true },
  { id: 'threats', name: 'Define Threats', description: 'Add threat actors and scenarios', completed: false, current: false },
  { id: 'stressors', name: 'Configure Stressors', description: 'Set system stress parameters', completed: false, current: false },
  { id: 'engine', name: 'Choose Engine', description: 'Select simulation engine', completed: false, current: false },
  { id: 'launch', name: 'Launch Simulation', description: 'Start the digital experiment', completed: false, current: false }
]



const threatActors: ThreatActor[] = [
  {
    id: 'rpg-7v2',
    name: 'RPG-7V2 Anti-Tank Weapon',
    type: 'rpg',
    description: 'Soviet-designed rocket-propelled grenade launcher with enhanced penetration capabilities',
    classification: 'MANPATS - Man-Portable Anti-Tank System',
    threatLevel: 'high',
    technicalSpecs: {
      range: {
        effective: 300,
        maximum: 500,
        minimum: 10
      },
      accuracy: {
        circularErrorProbable: 2.5,
        probabilityOfHit: 75,
        dispersion: 1.2
      },
      payload: {
        type: 'PG-7VR tandem HEAT',
        weight: 2.6,
        explosiveEquivalent: 1.8,
        penetration: 600
      },
      mobility: {
        speed: 0,
        maneuverability: 'stationary',
        terrainLimitations: ['urban', 'forest']
      },
      detection: {
        radarCrossSection: 0.1,
        infraredSignature: 0.5,
        acousticSignature: 85,
        visualSignature: 'high'
      },
      countermeasures: {
        jammingResistance: 95,
        decoySusceptibility: 20,
        hardKillSusceptibility: 60
      }
    },
    operationalCharacteristics: {
      doctrine: 'Ambush and hit-and-run tactics',
      tactics: ['Close-range ambush', 'Urban warfare', 'Defensive positions'],
      coordination: 'Individual or small team',
      sustainability: 'Limited ammunition, requires resupply'
    },
    environmentalFactors: {
      weatherLimitations: ['Heavy rain', 'Strong winds', 'Low visibility'],
      terrainEffectiveness: {
        'urban': 85,
        'forest': 70,
        'desert': 60,
        'arctic': 40
      },
      timeOfDayEffectiveness: {
        'dawn': 80,
        'day': 75,
        'dusk': 85,
        'night': 60
      }
    }
  },
  {
    id: 'ied-vbied',
    name: 'Vehicle-Borne IED (VBIED)',
    type: 'ied',
    description: 'Vehicle-mounted improvised explosive device with large payload capacity',
    classification: 'VBIED - Vehicle-Borne Improvised Explosive Device',
    threatLevel: 'critical',
    technicalSpecs: {
      range: {
        effective: 50,
        maximum: 200,
        minimum: 5
      },
      accuracy: {
        circularErrorProbable: 15,
        probabilityOfHit: 90,
        dispersion: 5.0
      },
      payload: {
        type: 'ANFO/HE mixture',
        weight: 500,
        explosiveEquivalent: 350,
        penetration: 0
      },
      mobility: {
        speed: 80,
        maneuverability: 'vehicle-based',
        terrainLimitations: ['road networks', 'urban areas']
      },
      detection: {
        radarCrossSection: 5.0,
        infraredSignature: 2.0,
        acousticSignature: 95,
        visualSignature: 'high'
      },
      countermeasures: {
        jammingResistance: 100,
        decoySusceptibility: 5,
        hardKillSusceptibility: 80
      }
    },
    operationalCharacteristics: {
      doctrine: 'Suicide attack and mass casualty operations',
      tactics: ['Roadside ambush', 'Checkpoint attack', 'Urban penetration'],
      coordination: 'Individual or coordinated cell',
      sustainability: 'One-time use, requires extensive planning'
    },
    environmentalFactors: {
      weatherLimitations: ['Flooded roads', 'Snow/ice conditions'],
      terrainEffectiveness: {
        'urban': 95,
        'forest': 30,
        'desert': 70,
        'arctic': 20
      },
      timeOfDayEffectiveness: {
        'dawn': 85,
        'day': 90,
        'dusk': 85,
        'night': 75
      }
    }
  },
  {
    id: 'uas-switchblade',
    name: 'Switchblade 300 Loitering Munition',
    type: 'uas',
    description: 'Autonomous loitering munition with precision strike capabilities',
    classification: 'Loitering Munition - Class 1 UAS',
    threatLevel: 'high',
    technicalSpecs: {
      range: {
        effective: 5000,
        maximum: 10000,
        minimum: 100
      },
      accuracy: {
        circularErrorProbable: 1.0,
        probabilityOfHit: 95,
        dispersion: 0.5
      },
      payload: {
        type: 'Explosive fragmentation',
        weight: 0.5,
        explosiveEquivalent: 0.3,
        penetration: 50
      },
      mobility: {
        speed: 160,
        maneuverability: 'high',
        terrainLimitations: ['none']
      },
      detection: {
        radarCrossSection: 0.01,
        infraredSignature: 0.2,
        acousticSignature: 45,
        visualSignature: 'low'
      },
      countermeasures: {
        jammingResistance: 85,
        decoySusceptibility: 30,
        hardKillSusceptibility: 40
      }
    },
    operationalCharacteristics: {
      doctrine: 'Precision strike and reconnaissance',
      tactics: ['Loitering surveillance', 'Precision strike', 'Area denial'],
      coordination: 'Networked operations',
      sustainability: 'One-way mission, requires C2 infrastructure'
    },
    environmentalFactors: {
      weatherLimitations: ['High winds', 'Heavy precipitation', 'Low visibility'],
      terrainEffectiveness: {
        'urban': 90,
        'forest': 85,
        'desert': 95,
        'arctic': 80
      },
      timeOfDayEffectiveness: {
        'dawn': 90,
        'day': 95,
        'dusk': 90,
        'night': 85
      }
    }
  }
]

const stressors: Stressor[] = [
  {
    id: 'shorad-counter-uas',
    name: 'SHORAD Counter-UAS Engagement',
    type: 'defense',
    description: 'Simulated SHORAD (Short Range Air Defense) engagement against hostile UAS threats',
    classification: 'SHORAD/C-UAS TTP',
    parameters: {
      intensity: {
        value: 1,
        unit: 'engagement',
        range: { min: 1, max: 5 }
      },
      duration: {
        value: 5,
        unit: 'minutes',
        continuous: false
      }
    },
    effects: {
      primary: ['UAS neutralization', 'Sensor cueing', 'Threat detection'],
      secondary: ['Collateral risk', 'Sensor saturation'],
      cumulative: ['Improved airspace security', 'TTP validation']
    },
    mitigation: {
      countermeasures: ['Radar tracking', 'EO/IR cueing', 'Kinetic interceptors', 'Electronic warfare'],
      effectiveness: 90,
      requirements: ['Integrated SHORAD system', 'C-UAS doctrine', 'Operator training']
    }
  }
];

// Location options table
const locationOptions = [
  { key: "fort_morgan", display: "Fort Morgan" },
  { key: "fort_greely", display: "Fort Greely" },
  { key: "grafenwoehr_gta", display: "Grafenwöhr Training Area (GTA)" },
];

export default function ScenarioBuilder() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedEnvironment, setSelectedEnvironment] = useState<SimulationEnvironment>(simulationEnvironments[0]);
  const [selectedScenario, setSelectedScenario] = useState<string>('');
  const [selectedSubsystem, setSelectedSubsystem] = useState<string>('');
  const [selectedParameters, setSelectedParameters] = useState<{ [key: string]: any }>({});
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [selectedEngine, setSelectedEngine] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string>('');

  // T&E Workflow State
  const [testObjective, setTestObjective] = useState({
    testType: '',
    operationalTheater: '',
    enemyThreatLevel: 'low',
    terrainType: 'urban',
    successCriteria: ''
  });

  const [testSetup, setTestSetup] = useState({
    platformVariant: 'M2A3',
    weather: 'clear',
    timeOfDay: 'day',
    battlefieldNoise: 'low',
    instrumentation: {
      dataLogger: false,
      lidarOptical: false,
      commsRecorder: false,
      powerEngineDiagnostics: false
    }
  });

  const [preTestChecklist, setPreTestChecklist] = useState({
    vehicleSystemsChecked: false,
    safetyProtocolsAcknowledged: false,
    dataChannelsVerified: false,
    teamRolesAssigned: false
  });

  const [liveDashboard, setLiveDashboard] = useState({
    vehicleTelemetry: {
      speed: 0,
      engineTemp: 0,
      fuelUse: 0
    },
    sensorFeeds: {
      optics: 'active',
      lidar: 'active',
      acoustic: 'active'
    },
    positionTracking: {
      gps: 'active',
      inertial: 'active'
    }
  });

  const [testResults, setTestResults] = useState({
    observations: {
      humanObservers: '',
      automatedLogsCollected: false
    },
    metrics: {
      distanceTraveled: 0,
      timeToTarget: 0,
      hitAccuracy: { hits: 0, total: 0 },
      commsUptime: 0
    },
    anomalies: {
      detected: false,
      description: ''
    }
  });

  const [reportSettings, setReportSettings] = useState({
    format: 'pdf',
    includeRawLogs: true,
    includeSummaryCharts: true,
    includePhotosVideos: false,
    syncToMBSE: true,
    updateDigitalTwin: true,
    recommendRetest: false
  });

  // Parse query param for template
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const templateId = params.get('template');
    if (templateId) {
      const allTemplates = [...exampleTemplates, ...existingTemplates];
      const tpl = allTemplates.find(t => t.id === templateId);
      if (tpl) {
        setSelectedTemplate(tpl);
        // Pre-select environment if defined
        if (typeof tpl.testConfig?.environment === 'string') {
          const env = simulationEnvironments.find(e => e.id === tpl.testConfig?.environment);
          if (env) setSelectedEnvironment(env);
        }
        // Pre-select scenario, subsystem, parameters, tools as needed
        // (Extend here as needed for richer pre-selection)
      }
    }
  }, [location.search]);

  // Add location selection for geosimulation/terrain
  const isGeoSim = selectedEnvironment.id === 'terrain';
  const geoLocations = [
    { key: 'ft_gordon', display: 'Fort Gordon' },
    { key: 'ft_morgan', display: 'Fort Morgan' },
    { key: 'ft_greely', display: 'Fort Greely' },
    { key: 'grafenwoehr_gta', display: 'Grafenwöhr Training Area (GTA)' },
  ];

  // T&E Workflow Steps
  const steps = [
    { id: 'test-objective', name: 'Define Test Objective', description: 'Set test type, scenario context, and success criteria' },
    { id: 'test-setup', name: 'Configure Test Setup', description: 'Select platform variant, environment parameters, and instrumentation' },
    { id: 'execute-monitor', name: 'Execute and Monitor', description: 'Run pre-test checklist and monitor live dashboard' },
    { id: 'capture-analyze', name: 'Capture and Analyze Results', description: 'Record observations, metrics, and anomalies' },
    { id: 'report-feedback', name: 'Generate Report and Feedback Loop', description: 'Create T&E report and sync with MBSE' },
  ];

  // Dynamic scenario options based on environment
  const scenarioOptions = selectedEnvironment ? [
    { id: 'default', name: 'Default Scenario', description: 'Standard scenario for this environment' },
    // Add more scenarios per environment as needed
  ] : [];

  // Dynamic subsystem options based on environment
  const subsystemOptions = selectedEnvironment ? [
    { id: 'default', name: 'Default Subsystem', description: 'Standard subsystem/component' },
    // Add more subsystems per environment as needed
  ] : [];

  // Dynamic parameter form (example)
  const parameterFields = selectedEnvironment ? [
    { name: 'duration', label: 'Simulation Duration (s)', type: 'number', required: true },
    { name: 'notes', label: 'Notes', type: 'string', required: false },
    // Add more fields per environment as needed
  ] : [];

  // Dynamic tool/engine options
  const toolOptions = selectedEnvironment ? selectedEnvironment.tools : [];

  // T&E Workflow Step Content
  const renderStepContent = () => {
    switch (steps[currentStep].id) {
      case 'test-objective':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-4">Step 1: Define Test Objective</h2>
            
            {/* Test Type */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Test Type:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['Mobility', 'Survivability', 'Firepower', 'Network Integration', 'Environmental Durability'].map(type => (
                  <button
                    key={type}
                    onClick={() => setTestObjective(prev => ({ ...prev, testType: type }))}
                    className={`p-3 border rounded-lg transition-all ${
                      testObjective.testType === type 
                        ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal' 
                        : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Scenario Context */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Scenario Context:</h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Operational Theater:</label>
                  <input
                    type="text"
                    value={testObjective.operationalTheater}
                    onChange={(e) => setTestObjective(prev => ({ ...prev, operationalTheater: e.target.value }))}
                    className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    placeholder="Enter operational theater..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Enemy Threat Level:</label>
                  <div className="flex gap-3">
                    {['Low', 'Medium', 'High'].map(level => (
                      <button
                        key={level}
                        onClick={() => setTestObjective(prev => ({ ...prev, enemyThreatLevel: level.toLowerCase() }))}
                        className={`px-4 py-2 border rounded transition-all ${
                          testObjective.enemyThreatLevel === level.toLowerCase()
                            ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal'
                            : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Terrain Type:</label>
                  <div className="flex gap-3">
                    {['Urban', 'Desert', 'Forest', 'Mixed'].map(terrain => (
                      <button
                        key={terrain}
                        onClick={() => setTestObjective(prev => ({ ...prev, terrainType: terrain.toLowerCase() }))}
                        className={`px-4 py-2 border rounded transition-all ${
                          testObjective.terrainType === terrain.toLowerCase()
                            ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal'
                            : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                        }`}
                      >
                        {terrain}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Success Criteria */}
            <div className="space-y-3">
              <h3 className="text-lg font-medium text-foundry-100">Success Criteria:</h3>
              <textarea
                value={testObjective.successCriteria}
                onChange={(e) => setTestObjective(prev => ({ ...prev, successCriteria: e.target.value }))}
                className="w-full p-3 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                rows={3}
                placeholder="E.g., 'Hit target at 2 km within 3 seconds', or 'Maintain comms link under jamming'"
              />
            </div>
                    </div>
        );

      case 'test-setup':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-4">Step 2: Configure Test Setup</h2>
            
            {/* Platform Variant */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Platform Variant:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['M2A3', 'M2A4', 'IFV variant with TOW', 'Scout variant'].map(variant => (
                  <button
                    key={variant}
                    onClick={() => setTestSetup(prev => ({ ...prev, platformVariant: variant }))}
                    className={`p-3 border rounded-lg transition-all ${
                      testSetup.platformVariant === variant 
                        ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal' 
                        : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>

            {/* Environment Parameters */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Environment Parameters:</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-2">Weather:</label>
                  <div className="space-y-2">
                    {['Clear', 'Rain', 'Fog', 'Extreme Heat'].map(weather => (
                      <button
                        key={weather}
                        onClick={() => setTestSetup(prev => ({ ...prev, weather: weather.toLowerCase() }))}
                        className={`w-full p-2 border rounded transition-all ${
                          testSetup.weather === weather.toLowerCase()
                            ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal'
                            : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                        }`}
                      >
                        {weather}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-2">Time of Day:</label>
                  <div className="space-y-2">
                    {['Day', 'Night', 'Dawn/Dusk'].map(time => (
                      <button
                        key={time}
                        onClick={() => setTestSetup(prev => ({ ...prev, timeOfDay: time.toLowerCase() }))}
                        className={`w-full p-2 border rounded transition-all ${
                          testSetup.timeOfDay === time.toLowerCase()
                            ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal'
                            : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-2">Battlefield Noise:</label>
                  <div className="space-y-2">
                    {['Low', 'Medium', 'High'].map(noise => (
                      <button
                        key={noise}
                        onClick={() => setTestSetup(prev => ({ ...prev, battlefieldNoise: noise.toLowerCase() }))}
                        className={`w-full p-2 border rounded transition-all ${
                          testSetup.battlefieldNoise === noise.toLowerCase()
                            ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal'
                            : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                        }`}
                      >
                        {noise}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Instrumentation */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Instrumentation:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { key: 'dataLogger', label: 'Data Logger' },
                  { key: 'lidarOptical', label: 'LIDAR / Optical Sensors' },
                  { key: 'commsRecorder', label: 'Comms Recorder' },
                  { key: 'powerEngineDiagnostics', label: 'Power & Engine Diagnostics' }
                ].map(item => (
                  <label key={item.key} className="flex items-center space-x-2 p-3 border border-foundry-600 bg-foundry-700 rounded cursor-pointer hover:border-foundry-500">
                    <input
                      type="checkbox"
                      checked={testSetup.instrumentation[item.key as keyof typeof testSetup.instrumentation]}
                      onChange={(e) => setTestSetup(prev => ({
                        ...prev,
                        instrumentation: {
                          ...prev.instrumentation,
                          [item.key]: e.target.checked
                        }
                      }))}
                      className="text-forgesim-teal"
                    />
                    <span className="text-foundry-100">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
        // Use the same location data structure as Templates modal
        // For demo, use testLocations (or adapt to your data source)
        const locations: TestLocation[] = testLocations;
        const selectedLocationObj = locations.find(l => l.id === selectedLocation) || null;
        return (
          <div className="flex flex-col items-center w-full">
            <h3 className="text-lg font-semibold text-foundry-100 mb-4">Select Testing Location</h3>
            {/* Cesium Globe */}
            <div style={{ width: '100%', maxWidth: 640 }}>
              <CesiumMap
                selectedLocation={selectedLocationObj}
                width={640}
                height={400}
              />
            </div>
            <div className="text-xs text-foundry-400 mt-2 mb-8">(Select a location from the dropdown below. The map will update to show your selection.)</div>
            {/* Dropdown for locations */}
            <select
              className="w-full max-w-md p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 mb-4"
              style={{ marginTop: '1.5rem' }}
              value={selectedLocation || ''}
              onChange={e => setSelectedLocation(e.target.value)}
            >
              <option value="" disabled>Select a location...</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.facility})
                </option>
              ))}
            </select>
            {/* Show selected location details */}
            {selectedLocationObj && (
              <div className="w-full max-w-md bg-foundry-800 border border-foundry-700 rounded p-3 mb-2">
                <div className="font-bold text-accent-200 mb-1">{selectedLocationObj.name}</div>
                <div className="text-sm text-foundry-300 mb-1">{selectedLocationObj.facility}</div>
                <div className="text-xs text-foundry-400 mb-1">{selectedLocationObj.description}</div>
                {selectedLocationObj.capabilities && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedLocationObj.capabilities.map(s => (
                      <span key={s} className="px-2 py-1 bg-foundry-700 text-foundry-300 text-xs rounded">{s}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case 'execute-monitor':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-4">Step 3: Execute and Monitor</h2>
            
            {/* Pre-Test Checklist */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Pre-Test Checklist:</h3>
              <div className="space-y-3">
                {[
                  { key: 'vehicleSystemsChecked', label: 'Vehicle systems checked' },
                  { key: 'safetyProtocolsAcknowledged', label: 'Safety protocols acknowledged' },
                  { key: 'dataChannelsVerified', label: 'Data channels verified' },
                  { key: 'teamRolesAssigned', label: 'Team roles assigned' }
                ].map(item => (
                  <label key={item.key} className="flex items-center space-x-2 p-3 border border-foundry-600 bg-foundry-700 rounded cursor-pointer hover:border-foundry-500">
                    <input
                      type="checkbox"
                      checked={preTestChecklist[item.key as keyof typeof preTestChecklist]}
                      onChange={(e) => setPreTestChecklist(prev => ({
                        ...prev,
                        [item.key]: e.target.checked
                      }))}
                      className="text-forgesim-teal"
                    />
                    <span className="text-foundry-100">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Live Dashboard */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Live Dashboard Inputs (if applicable):</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border border-foundry-600 bg-foundry-700 rounded">
                  <h4 className="font-medium text-foundry-100 mb-3">Vehicle Telemetry:</h4>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-sm text-foundry-200">Speed: {liveDashboard.vehicleTelemetry.speed} km/h</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={liveDashboard.vehicleTelemetry.speed}
                        onChange={(e) => setLiveDashboard(prev => ({
                          ...prev,
                          vehicleTelemetry: { ...prev.vehicleTelemetry, speed: parseInt(e.target.value) }
                        }))}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-foundry-200">Engine Temp: {liveDashboard.vehicleTelemetry.engineTemp}°C</label>
                      <input
                        type="range"
                        min="0"
                        max="150"
                        value={liveDashboard.vehicleTelemetry.engineTemp}
                        onChange={(e) => setLiveDashboard(prev => ({
                          ...prev,
                          vehicleTelemetry: { ...prev.vehicleTelemetry, engineTemp: parseInt(e.target.value) }
                        }))}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-foundry-200">Fuel Use: {liveDashboard.vehicleTelemetry.fuelUse}%</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={liveDashboard.vehicleTelemetry.fuelUse}
                        onChange={(e) => setLiveDashboard(prev => ({
                          ...prev,
                          vehicleTelemetry: { ...prev.vehicleTelemetry, fuelUse: parseInt(e.target.value) }
                        }))}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 border border-foundry-600 bg-foundry-700 rounded">
                  <h4 className="font-medium text-foundry-100 mb-3">Sensor Feeds:</h4>
                  <div className="space-y-2">
                    {Object.entries(liveDashboard.sensorFeeds).map(([sensor, status]) => (
                      <div key={sensor} className="flex justify-between items-center">
                        <span className="text-sm text-foundry-200 capitalize">{sensor}:</span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          status === 'active' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                        }`}>
                          {status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 border border-foundry-600 bg-foundry-700 rounded">
                  <h4 className="font-medium text-foundry-100 mb-3">Position Tracking:</h4>
                  <div className="space-y-2">
                    {Object.entries(liveDashboard.positionTracking).map(([tracker, status]) => (
                      <div key={tracker} className="flex justify-between items-center">
                        <span className="text-sm text-foundry-200 uppercase">{tracker}:</span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          status === 'active' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                        }`}>
                          {status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'capture-analyze':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-4">Step 4: Capture and Analyze Results</h2>
            
            {/* Observations */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Observations:</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Human Observers:</label>
                  <input
                    type="text"
                    value={testResults.observations.humanObservers}
                    onChange={(e) => setTestResults(prev => ({
                      ...prev,
                      observations: { ...prev.observations, humanObservers: e.target.value }
                    }))}
                    className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    placeholder="Enter observer names..."
                  />
                </div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={testResults.observations.automatedLogsCollected}
                    onChange={(e) => setTestResults(prev => ({
                      ...prev,
                      observations: { ...prev.observations, automatedLogsCollected: e.target.checked }
                    }))}
                    className="text-forgesim-teal"
                  />
                  <span className="text-foundry-100">Automated Logs Collected: Y/N</span>
                </label>
              </div>
            </div>

            {/* Metrics */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Metrics:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Distance Traveled: _____ km</label>
                  <input
                    type="number"
                    value={testResults.metrics.distanceTraveled}
                    onChange={(e) => setTestResults(prev => ({
                      ...prev,
                      metrics: { ...prev.metrics, distanceTraveled: parseFloat(e.target.value) || 0 }
                    }))}
                    className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Time-to-Target: _____ s</label>
                  <input
                    type="number"
                    value={testResults.metrics.timeToTarget}
                    onChange={(e) => setTestResults(prev => ({
                      ...prev,
                      metrics: { ...prev.metrics, timeToTarget: parseFloat(e.target.value) || 0 }
                    }))}
                    className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Hit Accuracy: __ / __</label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={testResults.metrics.hitAccuracy.hits}
                      onChange={(e) => setTestResults(prev => ({
                        ...prev,
                        metrics: { 
                          ...prev.metrics, 
                          hitAccuracy: { 
                            ...prev.metrics.hitAccuracy, 
                            hits: parseInt(e.target.value) || 0 
                          } 
                        }
                      }))}
                      className="w-1/2 p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                      placeholder="0"
                    />
                    <input
                      type="number"
                      value={testResults.metrics.hitAccuracy.total}
                      onChange={(e) => setTestResults(prev => ({
                        ...prev,
                        metrics: { 
                          ...prev.metrics, 
                          hitAccuracy: { 
                            ...prev.metrics.hitAccuracy, 
                            total: parseInt(e.target.value) || 0 
                          } 
                        }
                      }))}
                      className="w-1/2 p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                      placeholder="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-1">Comms Uptime: __ %</label>
                  <input
                    type="number"
                    value={testResults.metrics.commsUptime}
                    onChange={(e) => setTestResults(prev => ({
                      ...prev,
                      metrics: { ...prev.metrics, commsUptime: parseFloat(e.target.value) || 0 }
                    }))}
                    className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    placeholder="0"
                    min="0"
                    max="100"
                  />
                </div>
              </div>
            </div>

            {/* Anomalies */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Anomalies or Failures:</h3>
              <div className="space-y-3">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={testResults.anomalies.detected}
                    onChange={(e) => setTestResults(prev => ({
                      ...prev,
                      anomalies: { ...prev.anomalies, detected: e.target.checked }
                    }))}
                    className="text-forgesim-teal"
                  />
                  <span className="text-foundry-100">Detected</span>
                </label>
                {testResults.anomalies.detected && (
                  <div>
                    <label className="block text-sm font-medium text-foundry-200 mb-1">If yes, describe:</label>
                    <textarea
                      value={testResults.anomalies.description}
                      onChange={(e) => setTestResults(prev => ({
                        ...prev,
                        anomalies: { ...prev.anomalies, description: e.target.value }
                      }))}
                      className="w-full p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                      rows={3}
                      placeholder="Describe the anomaly or failure..."
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'report-feedback':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-4">Step 5: Generate Report and Feedback Loop</h2>
            
            {/* Auto-generate T&E Report */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Auto-generate T&E Report:</h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-2">Format:</label>
                  <div className="flex gap-3">
                    {['PDF', 'XML', 'JSON'].map(format => (
                      <button
                        key={format}
                        onClick={() => setReportSettings(prev => ({ ...prev, format: format.toLowerCase() }))}
                        className={`px-4 py-2 border rounded transition-all ${
                          reportSettings.format === format.toLowerCase()
                            ? 'border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal'
                            : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 text-foundry-100'
                        }`}
                      >
                        {format}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foundry-200 mb-2">Include:</label>
                  <div className="space-y-2">
                    {[
                      { key: 'includeRawLogs', label: 'Raw Logs' },
                      { key: 'includeSummaryCharts', label: 'Summary Charts' },
                      { key: 'includePhotosVideos', label: 'Photos/Videos' }
                    ].map(item => (
                      <label key={item.key} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={reportSettings[item.key as keyof typeof reportSettings] as boolean}
                          onChange={(e) => setReportSettings(prev => ({
                            ...prev,
                            [item.key]: e.target.checked
                          }))}
                          className="text-forgesim-teal"
                        />
                        <span className="text-foundry-100">[{item.label}]</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Feedback to Model */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Feedback to Model:</h3>
              <div className="space-y-3">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={reportSettings.syncToMBSE}
                    onChange={(e) => setReportSettings(prev => ({ ...prev, syncToMBSE: e.target.checked }))}
                    className="text-forgesim-teal"
                  />
                  <span className="text-foundry-100">Sync back to MBSE (e.g., Cameo/FMU)</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={reportSettings.updateDigitalTwin}
                    onChange={(e) => setReportSettings(prev => ({ ...prev, updateDigitalTwin: e.target.checked }))}
                    className="text-forgesim-teal"
                  />
                  <span className="text-foundry-100">Update digital twin performance model</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={reportSettings.recommendRetest}
                    onChange={(e) => setReportSettings(prev => ({ ...prev, recommendRetest: e.target.checked }))}
                    className="text-forgesim-teal"
                  />
                  <span className="text-foundry-100">Recommend re-test or design change?</span>
                </label>
              </div>
            </div>

            {/* Save T&E Session */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foundry-100">Save T&E Session?</h3>
              <div className="flex gap-3">
                <button className="px-6 py-2 border border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal rounded hover:bg-forgesim-teal/20 transition-all">
                  Save Locally
                </button>
                <button className="px-6 py-2 border border-forgesim-teal bg-forgesim-teal/10 text-forgesim-teal rounded hover:bg-forgesim-teal/20 transition-all">
                  Upload to TestNet / DE Hub
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Digital Test Environment</h1>
          <p className="text-foundry-400">Design immersive digital experiments</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
        <div className="flex items-center justify-between">
          {steps.map((step, idx) => (
            <div
              key={step.id}
              className={`flex-1 flex flex-col items-center cursor-pointer hover:opacity-80`}
              onClick={() => setCurrentStep(idx)}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 text-lg font-bold ${currentStep === idx ? 'bg-accent-600 text-white' : 'bg-foundry-700 text-foundry-300'}`}>{idx + 1}</div>
              <div className={`text-xs font-semibold ${currentStep === idx ? 'text-accent-600' : 'text-foundry-400'}`}>{step.name}</div>
              {idx < steps.length - 1 && <div className="w-full h-1 bg-foundry-700 my-2" />}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
        {renderStepContent()}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6">
        <button
          className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 disabled:opacity-50"
          onClick={handlePrevStep}
          disabled={currentStep === 0}
        >
          Previous
        </button>
        <button
          className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 disabled:opacity-50"
          onClick={handleNextStep}
          disabled={currentStep === steps.length - 1}
        >
          Next
        </button>
      </div>
    </div>
  );
} 