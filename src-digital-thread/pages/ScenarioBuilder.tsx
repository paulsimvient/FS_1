import React, { useState, useEffect, useRef } from 'react'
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
  { key: "generic-testbed", display: "Generic Testbed" },
  { key: "digital_testbed", display: "Digital Testbed" },
  { key: "fort_morgan", display: "Fort Morgan" },
  { key: "fort_greely", display: "Fort Greely" },
  { key: "grafenwoehr_gta", display: "Grafenwöhr Training Area (GTA)" },
  { key: "near_earth_orbit", display: "Near Earth Orbit" },
  { key: "far_earth_orbit", display: "Far Earth Orbit" },
];

const orbitLocationCards = {
  near_earth_orbit: {
    name: 'Near Earth Orbit',
    description: 'Near-Earth simulation models environments in low Earth orbit (LEO), focusing on interactions with satellites, space stations, atmospheric drag, and geomagnetic forces.',
    facility: 'N/A',
    status: 'N/A',
    testType: 'Space Environment',
    coordinates: { latitude: 0, longitude: 0, altitude: 400000 },
    environment: {
      temperature: { operational: { min: -100, max: 100, unit: 'celsius' } },
      humidity: { relative: 0 },
      precipitation: { rain: { intensity: 0, resistance: 'N/A' } },
      terrain: { type: 'Space', vegetation: { type: 'None', density: 0 } }
    }
  },
  far_earth_orbit: {
    name: 'Far Earth Orbit',
    description: 'Far-Earth simulation represents scenarios in deep space or higher orbits (like GEO or beyond lunar orbit), emphasizing interplanetary trajectories, radiation exposure, and long-range communication delays.',
    facility: 'N/A',
    status: 'N/A',
    testType: 'Deep Space Environment',
    coordinates: { latitude: 0, longitude: 0, altitude: 35786000 },
    environment: {
      temperature: { operational: { min: -200, max: 120, unit: 'celsius' } },
      humidity: { relative: 0 },
      precipitation: { rain: { intensity: 0, resistance: 'N/A' } },
      terrain: { type: 'Space', vegetation: { type: 'None', density: 0 } }
    }
  }
};

// Custom Dropdown Component
function LocationDropdown({ options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const selectedOption = options.find(opt => opt.key === value);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = options.findIndex(opt => opt.key === value);
        let nextIdx = idx;
        if (e.key === 'ArrowDown') nextIdx = (idx + 1) % options.length;
        if (e.key === 'ArrowUp') nextIdx = (idx - 1 + options.length) % options.length;
        onChange(options[nextIdx].key);
      }
      if (e.key === 'Enter' || e.key === ' ') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, value, options, onChange]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (buttonRef.current && !buttonRef.current.contains(e.target) && listRef.current && !listRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div className="relative w-64">
      <button
        ref={buttonRef}
        className={`w-full text-left px-3 py-2 rounded border border-[#29344d] bg-[#1a2332] text-[#b8c7e0] font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00b4a0] focus:border-[#00b4a0] transition-colors`}
        onClick={() => setOpen(o => !o)}
        tabIndex={0}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selectedOption ? selectedOption.display : 'Select...'}
        <span className="float-right">▼</span>
      </button>
      {open && (
        <ul
          ref={listRef}
          className="absolute z-30 mt-1 w-full bg-[#232b3b] border border-[#29344d] rounded shadow-xl max-h-60 overflow-auto" style={{ backgroundColor: '#232b3b', boxShadow: '0 8px 32px 0 rgba(0,0,0,0.85)' }}
          tabIndex={-1}
          role="listbox"
        >
          {options.map(opt => (
            <li
              key={opt.key}
              className={`px-4 py-2 cursor-pointer select-none ${value === opt.key ? 'bg-[#223a5e] text-[#7ed6df]' : 'text-[#b8c7e0] hover:bg-[#29344d]'}`}
              onClick={() => { onChange(opt.key); setOpen(false); }}
              role="option"
              aria-selected={value === opt.key}
              tabIndex={0}
            >
              {opt.display}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ScenarioBuilder() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedSystem, setSelectedSystem] = useState<string>('')

  const [selectedThreats, setSelectedThreats] = useState<string[]>([])
  const [selectedStressors, setSelectedStressors] = useState<string[]>([])
  const [selectedEngine, setSelectedEngine] = useState<string>('isaacsim')
  const [scenarioName, setScenarioName] = useState('')
  const [scenarioDescription, setScenarioDescription] = useState('')
  const [usdFiles, setUsdFiles] = useState<string[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<string>("digital_testbed");

  useEffect(() => {
    axios.get('/api/usd/list').then(res => setUsdFiles(res.data));
  }, []);

  const handleNextStep = () => {
    if (currentStep < scenarioSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSystemSelect = (systemId: string) => {
    setSelectedSystem(systemId)
  }



  const handleThreatToggle = (threatId: string) => {
    setSelectedThreats(prev => 
      prev.includes(threatId) 
        ? prev.filter(id => id !== threatId)
        : [...prev, threatId]
    )
  }

  const handleStressorToggle = (stressorId: string) => {
    setSelectedStressors(prev => 
      prev.includes(stressorId) 
        ? prev.filter(id => id !== stressorId)
        : [...prev, stressorId]
    )
  }

  const handleLaunchSimulation = () => {
    const simulationConfig = {
      name: scenarioName || 'Unnamed Scenario',
      description: scenarioDescription || 'No description provided',
      system: selectedSystem || 'Unknown System',
      threats: selectedThreats,
      stressors: selectedStressors,
      engine: selectedEngine || 'Isaac Sim'
    }
    
    console.log('Launching simulation with:', simulationConfig)
    
    // Navigate to simulation wait page
    navigate('/simulation-wait', { 
      state: { simulationConfig }
    })
  }

  const lidarCameraSensors = [
    { id: 'lidar-01', name: 'Front LiDAR', type: 'lidar', description: 'High-resolution front-facing LiDAR sensor' },
    { id: 'camera-01', name: 'Front Camera', type: 'camera', description: 'HD front-facing camera sensor' },
    { id: 'camera-02', name: 'Rear Camera', type: 'camera', description: 'HD rear-facing camera sensor' },
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Select System
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-foundry-100 mb-2">Select Sensor Subsystem</h3>
              <p className="text-foundry-400">Choose a vehicle sensor subsystem (only LiDAR and Camera are available)</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lidarCameraSensors.map(sensor => {
                const isFrontLidar = sensor.id === 'lidar-01';
                const isDisabled = !isFrontLidar;
                return (
                  <div
                    key={sensor.id}
                    className={`p-4 border rounded-lg transition-colors ${
                      selectedSystem === sensor.id && isFrontLidar
                        ? 'border-accent-500 bg-accent-500/10'
                        : isDisabled
                          ? 'border-foundry-700 bg-foundry-900 opacity-60 cursor-not-allowed'
                          : 'border-foundry-700 hover:border-foundry-600 cursor-pointer'
                    }`}
                    onClick={isDisabled ? undefined : () => handleSystemSelect(sensor.id)}
                    style={isDisabled ? { pointerEvents: 'none' } : {}}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-4 h-4 bg-foundry-700 rounded-lg flex items-center justify-center">
                        {sensor.type === 'lidar' ? <Layers className="w-4 h-4 text-accent-400" /> : <Camera className="w-4 h-4 text-accent-400" />}
                      </div>
                      <h4 className="font-medium text-foundry-100">{sensor.name}</h4>
                    </div>
                    <p className="text-sm text-foundry-300 mb-1 capitalize">{sensor.type}</p>
                    <p className="text-xs text-foundry-400">{sensor.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 1: // Define Threats
        // Only show the UAS threat actor, others are 'NOT AVAILABLE IN DEMO'
        const uasThreat = threatActors.find(t => t.type === 'uas');
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-foundry-100 mb-2">Define Threat Actors</h3>
              <p className="text-foundry-400">Add threat actors and their capabilities to the scenario</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* UAS Threat Actor Card */}
              {uasThreat && (
                <div 
                  key={uasThreat.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedThreats.includes(uasThreat.id) 
                      ? 'border-accent-500 bg-accent-500/10' 
                      : 'border-foundry-700 hover:border-foundry-600'
                  }`}
                  onClick={() => handleThreatToggle(uasThreat.id)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 bg-foundry-700 rounded-lg flex items-center justify-center">
                        <Target className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foundry-100">{uasThreat.name}</h4>
                        <p className="text-sm text-foundry-400 capitalize">{uasThreat.type}</p>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs ${
                      uasThreat.threatLevel === 'critical' ? 'bg-error-500 text-white' :
                      uasThreat.threatLevel === 'high' ? 'bg-warning-500 text-white' :
                      uasThreat.threatLevel === 'medium' ? 'bg-accent-500 text-white' :
                      'bg-success-500 text-white'
                    }`}>
                      {uasThreat.threatLevel}
                    </div>
                  </div>
                  <div className="space-y-1">
                    {uasThreat.operationalCharacteristics.tactics.slice(0, 3).map((tactic, index) => (
                      <div key={index} className="text-xs text-foundry-400">- {tactic}</div>
                    ))}
                  </div>
                </div>
              )}
              {/* Other threat actors: NOT AVAILABLE IN DEMO */}
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="p-4 border border-dashed border-foundry-700 rounded-lg flex items-center justify-center text-foundry-400 bg-foundry-900" style={{ minHeight: 120 }}>
                  <span className="text-lg font-semibold">NOT AVAILABLE IN DEMO</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 2: // Configure Stressors
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-foundry-100 mb-2">Configure System Stressors</h3>
              <p className="text-foundry-400">Define stress parameters that will be applied to the system</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stressors.map((stressor) => (
                <div 
                  key={stressor.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedStressors.includes(stressor.id) 
                      ? 'border-accent-500 bg-accent-500/10' 
                      : 'border-foundry-700 hover:border-foundry-600'
                  }`}
                  onClick={() => handleStressorToggle(stressor.id)}
                >
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-4 h-4 bg-foundry-700 rounded-lg flex items-center justify-center">
                      <Target className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foundry-100">{stressor.name}</h4>
                      <p className="text-sm text-foundry-400 capitalize">{stressor.type}</p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-foundry-300 mb-3">{stressor.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-foundry-400">Intensity:</span>
                      <span className="text-foundry-100">{stressor.parameters.intensity.value} {stressor.parameters.intensity.unit}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-foundry-400">Duration:</span>
                      <span className="text-foundry-100">{stressor.parameters.duration.value} {stressor.parameters.duration.unit}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-foundry-400">Classification:</span>
                      <span className="text-foundry-100 text-xs">{stressor.classification}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 3: // Choose Engine
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-foundry-100 mb-2">Choose Simulation Engine</h3>
              <p className="text-foundry-400">Select the simulation engine for your digital experiment</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* NVIDIA IsaacSim - selectable and highlighted */}
              <div 
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedEngine === 'isaacsim' 
                    ? 'border-accent-500 bg-accent-500/10' 
                    : 'border-foundry-700 hover:border-foundry-600'
                }`}
                onClick={() => setSelectedEngine('isaacsim')}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-accent-600 rounded-lg flex items-center justify-center">
                    <Globe className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foundry-100">NVIDIA IsaacSim</h4>
                    <p className="text-sm text-foundry-400">Real-time 3D simulation & visualization</p>
                  </div>
                </div>
              </div>
              {/* Ansys - not functional */}
              <div 
                className="p-4 border border-dashed rounded-lg bg-foundry-800 opacity-60 cursor-not-allowed relative"
                title="Not available"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-foundry-700 rounded-lg flex items-center justify-center">
                    <Zap className="w-4 h-4 text-foundry-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foundry-100">Ansys</h4>
                    <p className="text-sm text-foundry-400">Engineering simulation & analysis</p>
                  </div>
                </div>
                <div className="absolute top-2 right-2 text-xs text-yellow-400 font-semibold">NOT AVAILABLE</div>
              </div>
              {/* Custom/Other - greyed out */}
              <div 
                className="p-4 border rounded-lg bg-foundry-900 opacity-40 cursor-not-allowed"
                title="Not available"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-foundry-700 rounded-lg flex items-center justify-center">
                    <Settings className="w-4 h-4 text-foundry-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foundry-100">Custom Engine</h4>
                    <p className="text-sm text-foundry-400">Custom simulation implementation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 4: // Launch Simulation
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-foundry-100 mb-2">Launch Digital Experiment</h3>
              <p className="text-foundry-400">Review and launch your scenario</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Scenario Name</label>
                  <input
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="Enter scenario name..."
                    className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foundry-300 mb-2">Description</label>
                  <textarea
                    value={scenarioDescription}
                    onChange={(e) => setScenarioDescription(e.target.value)}
                    placeholder="Describe your scenario..."
                    rows={4}
                    className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                  />
                </div>
              </div>
              
              <div className="bg-foundry-800 rounded-lg p-4">
                <h4 className="font-medium text-foundry-100 mb-3">Scenario Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-foundry-400">System:</span>
                    <span className="text-foundry-100">{selectedSystem || 'Not selected'}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-foundry-400">Threats:</span>
                    <span className="text-foundry-100">{selectedThreats.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foundry-400">Stressors:</span>
                    <span className="text-foundry-100">{selectedStressors.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foundry-400">Engine:</span>
                    <span className="text-foundry-100">{selectedEngine || 'Not selected'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  // Find selected location object for CesiumMap
  let selectedTestLocation = null;
  if (selectedLocationId === 'generic-testbed') {
    selectedTestLocation = {
      id: 'generic-testbed',
      name: 'Generic Testbed',
      coordinates: { latitude: 0, longitude: 0, altitude: 0 },
      description: 'A generic, non-location-specific testbed for digital experiments and simulations.',
      testType: 'integration',
      facility: 'N/A',
      status: 'active',
      testCases: [],
      environment: {
        temperature: {
          operational: { min: 0, max: 0, unit: 'celsius' },
          storage: { min: 0, max: 0, unit: 'celsius' },
          thermalShock: { enabled: false }
        },
        humidity: { relative: 0, absolute: 0, dewPoint: 0, sustained: false, tropical: false },
        precipitation: {
          rain: { intensity: 0, resistance: 'none' },
          icing: { enabled: false },
          freezingRain: { enabled: false }
        },
        particulate: { dust: { enabled: false }, sand: { enabled: false } },
        corrosion: { saltFog: { enabled: false }, marine: { enabled: false }, coastal: { enabled: false } },
        altitude: { maxAltitude: 0, pressureEffects: false, temperatureGradient: 0, thinAir: false },
        vibration: {
          vehicle: { enabled: false },
          weaponsFire: { enabled: false },
          transportation: { enabled: false }
        },
        electromagnetic: {
          emi: { enabled: false, milStd461g: false },
          emc: { enabled: false, immunity: false, emissions: false }
        },
        solar: {
          radiation: { enabled: false, uvDegradation: false, heatBuildup: false },
          exposure: { duration: 0 }
        },
        terrain: {
          type: '',
          elevation: { mean: 0, range: { min: 0, max: 0 }, slope: 0 },
          surface: { composition: '', density: 0, thermalConductivity: 0 },
          vegetation: { type: '', density: 0, height: 0 }
        },
        operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
      },
      capabilities: ['General testing', 'Simulation', 'Demo'],
      lastTestDate: '',
      nextScheduledTest: '',
      milStdCompliance: { milStd810h: false, milStd461g: false, otherStandards: [] },
      isCold: false,
      usdFile: ''
    };
  } else if (selectedLocationId === 'digital_testbed') {
    selectedTestLocation = {
      name: 'Digital Testbed',
      description: 'The digital testbed is a general-purpose simulation environment used to evaluate and validate systems, technologies, or concepts in a virtual, controlled setting before real-world deployment.',
      facility: 'N/A',
      status: 'N/A',
      testType: 'General Simulation',
      coordinates: { latitude: 0, longitude: 0, altitude: 0 },
      environment: {
        temperature: { operational: { min: 0, max: 0, unit: 'celsius' } },
        humidity: { relative: 0 },
        precipitation: { rain: { intensity: 0, resistance: 'N/A' } },
        terrain: { type: 'Virtual', vegetation: { type: 'None', density: 0 } }
      }
    };
  } else if (selectedLocationId === 'fort_greely') {
    selectedTestLocation = testLocations.find(loc => loc.name.toLowerCase().includes('greely')) || null;
  } else if (selectedLocationId === 'fort_morgan') {
    selectedTestLocation = testLocations.find(loc => loc.name.toLowerCase().includes('morgan')) || null;
  } else if (selectedLocationId === 'grafenwoehr_gta') {
    selectedTestLocation = testLocations.find(loc => loc.name.toLowerCase().includes('grafenwöhr') || loc.name.toLowerCase().includes('gta')) || null;
  } else if (selectedLocationId === 'near_earth_orbit') {
    selectedTestLocation = orbitLocationCards.near_earth_orbit;
  } else if (selectedLocationId === 'far_earth_orbit') {
    selectedTestLocation = orbitLocationCards.far_earth_orbit;
  }
  // Find selected location for image and dropdown
  const selectedLocation = locationOptions.find(loc => loc.key === selectedLocationId);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Synthetic Environment</h1>
          <p className="text-foundry-400">Design immersive digital experiments</p>
        </div>
        <div>
          <button
            className="px-6 py-3 bg-accent-600 text-white rounded-lg hover:bg-accent-700 flex items-center text-lg font-semibold shadow"
            onClick={handleLaunchSimulation}
          >
            <Play className="w-5 h-5 mr-2" />
            Launch Test
          </button>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
        <div className="flex items-center justify-between">
          {scenarioSteps.map((step, index) => (
            <div key={step.id} className="flex items-center cursor-pointer group" onClick={() => setCurrentStep(index)}>
              <div className={`flex items-center space-x-2 ${
                index <= currentStep ? 'text-accent-400' : 'text-foundry-600'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-150 ${
                  index < currentStep ? 'bg-success-600 text-white' :
                  index === currentStep ? 'bg-accent-600 text-white' :
                  'bg-foundry-700 text-foundry-400 group-hover:bg-foundry-600'
                }`}>
                  {index < currentStep ? <CheckCircle className="w-4 h-4" /> : index + 1}
                </div>
                <div className="hidden md:block">
                  <div className="text-sm font-medium">{step.name}</div>
                  <div className="text-xs text-foundry-400">{step.description}</div>
                </div>
              </div>
              {index < scenarioSteps.length - 1 && (
                <div className="w-8 h-1 bg-foundry-700 mx-2 rounded-full" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Location Info Card, Dropdown, and Cesium Map */}
      <div className="my-8 flex flex-row gap-8 items-start">
        {/* Info Card on the far left */}
        <div className="flex flex-col items-start" style={{ minWidth: 340, maxWidth: 400 }}>
          {selectedTestLocation && (
            <div className="bg-[#202a3a] border border-[#29344d] rounded-lg p-4 w-full shadow-md mb-4">
              <h2 className="text-lg font-bold text-[#b8c7e0] mb-1">{selectedTestLocation.name}</h2>
              <p className="text-[#7b8ca6] mb-2">{selectedTestLocation.description}</p>
              {!(selectedLocationId === 'digital_testbed' || selectedLocationId === 'near_earth_orbit' || selectedLocationId === 'far_earth_orbit') && <>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Facility:</b> {selectedTestLocation.facility}</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Status:</b> {selectedTestLocation.status}</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Test Type:</b> {selectedTestLocation.testType}</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Coordinates:</b> {selectedTestLocation.coordinates.latitude}, {selectedTestLocation.coordinates.longitude}, alt {selectedTestLocation.coordinates.altitude}m</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Temperature (Operational):</b> {selectedTestLocation.environment.temperature.operational.min} to {selectedTestLocation.environment.temperature.operational.max}°{selectedTestLocation.environment.temperature.operational.unit === 'celsius' ? 'C' : 'F'}</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Humidity (Relative):</b> {selectedTestLocation.environment.humidity.relative}%</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Precipitation (Rain):</b> {selectedTestLocation.environment.precipitation.rain.intensity}mm/hr, {selectedTestLocation.environment.precipitation.rain.resistance}</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Terrain:</b> {selectedTestLocation.environment.terrain.type}</div>
                <div className="text-sm text-[#7b8ca6] mb-1"><b className='text-[#b8c7e0]'>Vegetation:</b> {selectedTestLocation.environment.terrain.vegetation.type}, density {selectedTestLocation.environment.terrain.vegetation.density}%</div>
              </>}
            </div>
          )}
        </div>
        {/* Dropdown and Map to the right */}
        <div className="flex flex-col flex-1 min-w-[400px] max-w-[800px]">
          {/* Dropdown above the map, always visible and prominent */}
          <div className="mb-6 p-4 bg-[#232b3b] rounded-lg border border-[#29344d] shadow-md w-full" style={{ zIndex: 10 }}>
            <label htmlFor="location-select" className="block text-foundry-300 text-sm mb-1">Select Test Location</label>
            <LocationDropdown
              options={locationOptions}
              value={selectedLocationId}
              onChange={setSelectedLocationId}
            />
          </div>
          {/* Cesium Map below the dropdown */}
          <div style={{ height: 500, zIndex: 1 }}>
            <CesiumMap 
              width={800} 
              height={500} 
              selectedLocation={selectedTestLocation} 
              cameraHeight={
                selectedLocationId === 'near_earth_orbit' ? 400000 :
                selectedLocationId === 'far_earth_orbit' ? 35786000 :
                500
              }
            />
          </div>
        </div>
      </div>
      {/* Step Content */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      {/* Remove Next/Previous buttons at the bottom if present */}
    </div>
  )
} 