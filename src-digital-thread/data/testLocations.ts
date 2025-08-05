import { TestLocation } from '../types/locations';
import axios from 'axios';

export const testLocations: TestLocation[] = [
  {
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
  },
  {
    id: 'fort-morgan',
    name: 'Fort Morgan',
    coordinates: { latitude: 30.2294, longitude: -88.0228, altitude: 5 },
    description: 'Coastal military testing facility with diverse terrain for amphibious and coastal operations testing',
    testType: 'environmental',
    facility: 'Army Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-001', 'TEST-002'],
    environment: {
      temperature: {
        operational: { min: -5, max: 40, unit: 'celsius' },
        storage: { min: -20, max: 60, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 8, cycles: 5 }
      },
      humidity: { relative: 85, absolute: 25, dewPoint: 20, sustained: true, tropical: true },
      precipitation: {
        rain: { intensity: 150, resistance: 'heavy', milStd810h: 'Method 506.6' },
        icing: { enabled: false },
        freezingRain: { enabled: false }
      },
      particulate: {
        dust: { enabled: true, concentration: 1.5, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: true, concentration: 2.0, particleSize: '150-850μm' }
      },
      corrosion: {
        saltFog: { enabled: true, concentration: 8, duration: 120, temperature: 35 },
        marine: { enabled: true },
        coastal: { enabled: true }
      },
      altitude: { maxAltitude: 50, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, sea' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 1100, uvDegradation: true, heatBuildup: true },
        exposure: { duration: 10, angle: 60 }
      },
      terrain: {
        type: 'Coastal terrain with beaches, marshes, and mixed vegetation',
        elevation: { mean: 5, range: { min: 0, max: 20 }, slope: 3 },
        surface: { composition: 'Sand, soil, and marsh', density: 1600, thermalConductivity: 1.2 },
        vegetation: { type: 'Coastal vegetation and marsh grass', density: 70, height: 8 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
    },
    capabilities: ['Amphibious testing', 'Coastal operations', 'Salt corrosion testing', 'Marine environment testing'],
    lastTestDate: '2024-01-15',
    nextScheduledTest: '2024-03-20',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "FortMorgan.usd"
  },
  {
    id: 'fort-greely',
    name: 'Fort Greely',
    coordinates: { latitude: 63.9667, longitude: -145.7167, altitude: 5 },
    description: 'Arctic tundra testing facility for extreme cold weather and permafrost operations testing',
    testType: 'environmental',
    facility: 'Army Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-011', 'TEST-012'],
    environment: {
      temperature: {
        operational: { min: -60, max: 15, unit: 'celsius' },
        storage: { min: -70, max: 25, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 25, cycles: 20 }
      },
      humidity: { relative: 70, absolute: 1, dewPoint: -40, sustained: false, tropical: false },
      precipitation: {
        rain: { intensity: 15, resistance: 'light', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 75, temperature: -50 },
        freezingRain: { enabled: true, conditions: 'Arctic tundra conditions' }
      },
      particulate: { dust: { enabled: false }, sand: { enabled: false } },
      corrosion: { saltFog: { enabled: false }, marine: { enabled: false }, coastal: { enabled: false } },
      altitude: { maxAltitude: 500, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-1.5g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, air' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 600, uvDegradation: true, heatBuildup: false },
        exposure: { duration: 2, angle: 10 }
      },
      terrain: {
        type: 'Arctic tundra with permafrost and sparse vegetation',
        elevation: { mean: 200, range: { min: 150, max: 800 }, slope: 5 },
        surface: { composition: 'Permafrost, tundra soil, and snow', density: 800, thermalConductivity: 0.2 },
        vegetation: { type: 'Tundra vegetation and moss', density: 15, height: 0.3 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'winter', lunarPhase: 'full', solarActivity: 'low' }
    },
    capabilities: ['Extreme cold weather testing', 'Permafrost operations', 'Tundra mobility', 'Arctic survival testing'],
    lastTestDate: '2024-01-20',
    nextScheduledTest: '2024-12-01',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: true,
    usdFile: "Alaska.usd"
  },
  {
    id: 'germany-test-range',
    name: 'Germany Test Range',
    coordinates: { latitude: 52.5200, longitude: 13.4050, altitude: 100 },
    description: 'European training range for NATO interoperability and combined arms testing',
    testType: 'integration',
    facility: 'Bundeswehr Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-009', 'TEST-010'],
    environment: {
      temperature: {
        operational: { min: -20, max: 35, unit: 'celsius' },
        storage: { min: -30, max: 50, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 12, cycles: 8 }
      },
      humidity: { relative: 75, absolute: 15, dewPoint: 10, sustained: true, tropical: false },
      precipitation: {
        rain: { intensity: 80, resistance: 'moderate', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 15, temperature: -5 },
        freezingRain: { enabled: true, conditions: 'Winter conditions' }
      },
      particulate: {
        dust: { enabled: true, concentration: 1.8, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: false }
      },
      corrosion: { saltFog: { enabled: false }, marine: { enabled: false }, coastal: { enabled: false } },
      altitude: { maxAltitude: 300, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, rail' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 950, uvDegradation: true, heatBuildup: false },
        exposure: { duration: 6, angle: 30 }
      },
      terrain: {
        type: 'Mixed European terrain with forests, hills, and training areas',
        elevation: { mean: 100, range: { min: 50, max: 400 }, slope: 8 },
        surface: { composition: 'Mixed soil and vegetation', density: 1700, thermalConductivity: 1.3 },
        vegetation: { type: 'Mixed forest and grassland', density: 80, height: 12 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
    },
    capabilities: ['NATO interoperability', 'Combined arms testing', 'European terrain testing', 'Multi-national exercises'],
    lastTestDate: '2024-02-10',
    nextScheduledTest: '2024-04-15',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GermanyTestRange.usd"
  },
  {
    id: 'white-sands-missile-range',
    name: 'White Sands Missile Range',
    coordinates: { latitude: 32.3403, longitude: -106.4792, altitude: 1200 },
    description: 'High-altitude desert testing range for missile and sensor testing',
    testType: 'sensor',
    facility: 'Army Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-004', 'TEST-008'],
    environment: {
      temperature: {
        operational: { min: -5, max: 45, unit: 'celsius' },
        storage: { min: -20, max: 60, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 12, cycles: 8 }
      },
      humidity: { relative: 25, absolute: 8, dewPoint: -10, sustained: false, tropical: false },
      precipitation: {
        rain: { intensity: 30, resistance: 'moderate', milStd810h: 'Method 506.6' },
        icing: { enabled: false },
        freezingRain: { enabled: false }
      },
      particulate: {
        dust: { enabled: true, concentration: 3.0, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: true, concentration: 5.0, particleSize: '150-850μm' }
      },
      corrosion: { saltFog: { enabled: false }, marine: { enabled: false }, coastal: { enabled: false } },
      altitude: { maxAltitude: 2000, pressureEffects: true, temperatureGradient: 6.5, thinAir: true },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '100g' },
        transportation: { enabled: true, method: 'road, air' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-40GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 1100, uvDegradation: true, heatBuildup: true },
        exposure: { duration: 10, angle: 60 }
      },
      terrain: {
        type: 'High desert with mountains and valleys',
        elevation: { mean: 1200, range: { min: 800, max: 2500 }, slope: 20 },
        surface: { composition: 'Desert soil and rock', density: 1700, thermalConductivity: 0.9 },
        vegetation: { type: 'Desert scrub and cacti', density: 15, height: 3 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'new', solarActivity: 'high' }
    },
    capabilities: ['Sensor testing', 'Communications testing', 'Long-range testing', 'Electromagnetic testing'],
    lastTestDate: '2024-02-28',
    nextScheduledTest: '2024-05-10',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GermanyTestRange.usd"
  },
  {
    id: 'fort-hood',
    name: 'Fort Hood',
    coordinates: { latitude: 31.1349, longitude: -97.7756, altitude: 300 },
    description: 'Major Army installation for operational testing and training',
    testType: 'integration',
    facility: 'Army Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-013', 'TEST-014'],
    environment: {
      temperature: {
        operational: { min: -5, max: 40, unit: 'celsius' },
        storage: { min: -20, max: 50, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 8, cycles: 6 }
      },
      humidity: { relative: 85, absolute: 25, dewPoint: 20, sustained: true, tropical: false },
      precipitation: {
        rain: { intensity: 80, resistance: 'heavy', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 15, temperature: -5 },
        freezingRain: { enabled: true, conditions: 'Winter conditions' }
      },
      particulate: {
        dust: { enabled: true, concentration: 1.5, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: false }
      },
      corrosion: {
        saltFog: { enabled: false },
        marine: { enabled: false },
        coastal: { enabled: false }
      },
      altitude: { maxAltitude: 500, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, rail' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 1000, uvDegradation: true, heatBuildup: true },
        exposure: { duration: 8, angle: 45 }
      },
      terrain: {
        type: 'Mixed terrain with training areas',
        elevation: { mean: 300, range: { min: 200, max: 600 }, slope: 8 },
        surface: { composition: 'Mixed soil and grass', density: 1600, thermalConductivity: 1.2 },
        vegetation: { type: 'Mixed forest and grassland', density: 70, height: 12 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
    },
    capabilities: ['Operational testing', 'Training integration', 'Multi-unit testing', 'Realistic scenarios'],
    lastTestDate: '2024-03-01',
    nextScheduledTest: '2024-04-20',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GermanyTestRange.usd"
  },
  {
    id: 'fort-irwin',
    name: 'Fort Irwin National Training Center',
    coordinates: { latitude: 35.2667, longitude: -116.6833, altitude: 800 },
    description: 'Desert training center for realistic combat scenario testing',
    testType: 'integration',
    facility: 'Army Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-015', 'TEST-016'],
    environment: {
      temperature: {
        operational: { min: 0, max: 45, unit: 'celsius' },
        storage: { min: -15, max: 60, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 12, cycles: 8 }
      },
      humidity: { relative: 20, absolute: 6, dewPoint: -8, sustained: false, tropical: false },
      precipitation: {
        rain: { intensity: 40, resistance: 'moderate', milStd810h: 'Method 506.6' },
        icing: { enabled: false },
        freezingRain: { enabled: false }
      },
      particulate: {
        dust: { enabled: true, concentration: 4.0, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: true, concentration: 6.0, particleSize: '150-850μm' }
      },
      corrosion: { saltFog: { enabled: false }, marine: { enabled: false }, coastal: { enabled: false } },
      altitude: { maxAltitude: 1200, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '1-3g' },
        weaponsFire: { enabled: true, shockLevel: '75g' },
        transportation: { enabled: true, method: 'road' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 1150, uvDegradation: true, heatBuildup: true },
        exposure: { duration: 11, angle: 75 }
      },
      terrain: {
        type: 'Desert with mountains and valleys',
        elevation: { mean: 800, range: { min: 500, max: 1500 }, slope: 18 },
        surface: { composition: 'Desert soil and rock', density: 1650, thermalConductivity: 0.85 },
        vegetation: { type: 'Desert scrub', density: 12, height: 2.5 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'new', solarActivity: 'high' }
    },
    capabilities: ['Combat scenario testing', 'Desert operations', 'Multi-domain testing', 'Realistic training'],
    lastTestDate: '2024-02-15',
    nextScheduledTest: '2024-05-05',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GermanyTestRange.usd"
  },
  {
    id: 'red-river-army-depot',
    name: 'Red River Army Depot',
    coordinates: { latitude: 33.4417, longitude: -94.4167, altitude: 100 },
    description: 'Maintenance and testing facility for ground combat systems',
    testType: 'mobility',
    facility: 'Army Materiel Command',
    status: 'active',
    testCases: ['TEST-017'],
    environment: {
      temperature: {
        operational: { min: -10, max: 40, unit: 'celsius' },
        storage: { min: -25, max: 55, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 8, cycles: 5 }
      },
      humidity: { relative: 90, absolute: 28, dewPoint: 22, sustained: true, tropical: false },
      precipitation: {
        rain: { intensity: 90, resistance: 'heavy', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 20, temperature: -8 },
        freezingRain: { enabled: true, conditions: 'Winter conditions' }
      },
      particulate: {
        dust: { enabled: true, concentration: 1.8, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: false }
      },
      corrosion: {
        saltFog: { enabled: false },
        marine: { enabled: false },
        coastal: { enabled: false }
      },
      altitude: { maxAltitude: 300, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, rail' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 1050, uvDegradation: true, heatBuildup: true },
        exposure: { duration: 8, angle: 45 }
      },
      terrain: {
        type: 'Mixed terrain with test tracks',
        elevation: { mean: 100, range: { min: 50, max: 300 }, slope: 6 },
        surface: { composition: 'Mixed soil and asphalt', density: 1700, thermalConductivity: 1.3 },
        vegetation: { type: 'Mixed forest and grassland', density: 65, height: 10 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
    },
    capabilities: ['Maintenance testing', 'Mobility testing', 'Component testing', 'Reliability testing'],
    lastTestDate: '2024-01-30',
    nextScheduledTest: '2024-04-10',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GermanyTestRange.usd"
  },
  {
    id: 'anniston-army-depot',
    name: 'Anniston Army Depot',
    coordinates: { latitude: 33.6598, longitude: -85.8316, altitude: 200 },
    description: 'Combat vehicle maintenance and testing facility',
    testType: 'mobility',
    facility: 'Army Materiel Command',
    status: 'active',
    testCases: ['TEST-018'],
    environment: {
      temperature: {
        operational: { min: -5, max: 35, unit: 'celsius' },
        storage: { min: -20, max: 50, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 7, cycles: 4 }
      },
      humidity: { relative: 85, absolute: 24, dewPoint: 18, sustained: true, tropical: false },
      precipitation: {
        rain: { intensity: 85, resistance: 'heavy', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 18, temperature: -6 },
        freezingRain: { enabled: true, conditions: 'Winter conditions' }
      },
      particulate: {
        dust: { enabled: true, concentration: 1.6, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: false }
      },
      corrosion: {
        saltFog: { enabled: false },
        marine: { enabled: false },
        coastal: { enabled: false }
      },
      altitude: { maxAltitude: 400, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, rail' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 1020, uvDegradation: true, heatBuildup: true },
        exposure: { duration: 8, angle: 40 }
      },
      terrain: {
        type: 'Mixed terrain with test facilities',
        elevation: { mean: 200, range: { min: 100, max: 500 }, slope: 7 },
        surface: { composition: 'Mixed soil and concrete', density: 1750, thermalConductivity: 1.4 },
        vegetation: { type: 'Mixed forest and grassland', density: 60, height: 8 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
    },
    capabilities: ['Vehicle testing', 'Component testing', 'Mobility testing', 'Reliability testing'],
    lastTestDate: '2024-02-05',
    nextScheduledTest: '2024-04-25',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GermanyTestRange.usd"
  },
  {
    id: 'fort-leonard-wood',
    name: 'Fort Leonard Wood',
    coordinates: { latitude: 37.7056, longitude: -92.1572, altitude: 350 },
    description: 'Engineer training and testing facility',
    testType: 'mobility',
    facility: 'Army Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-019'],
    environment: {
      temperature: {
        operational: { min: -15, max: 35, unit: 'celsius' },
        storage: { min: -30, max: 50, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 9, cycles: 6 }
      },
      humidity: { relative: 80, absolute: 20, dewPoint: 15, sustained: false, tropical: false },
      precipitation: {
        rain: { intensity: 75, resistance: 'moderate', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 30, temperature: -12 },
        freezingRain: { enabled: true, conditions: 'Winter conditions' }
      },
      particulate: {
        dust: { enabled: true, concentration: 1.4, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: false }
      },
      corrosion: {
        saltFog: { enabled: false },
        marine: { enabled: false },
        coastal: { enabled: false }
      },
      altitude: { maxAltitude: 600, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, rail' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 980, uvDegradation: true, heatBuildup: true },
        exposure: { duration: 7, angle: 35 }
      },
      terrain: {
        type: 'Mixed terrain with engineering test areas',
        elevation: { mean: 350, range: { min: 200, max: 700 }, slope: 12 },
        surface: { composition: 'Mixed soil and rock', density: 1650, thermalConductivity: 1.1 },
        vegetation: { type: 'Mixed forest and grassland', density: 75, height: 14 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
    },
    capabilities: ['Engineering testing', 'Mobility testing', 'Terrain testing', 'Crossing testing'],
    lastTestDate: '2024-01-25',
    nextScheduledTest: '2024-04-15',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GermanyTestRange.usd"
  },
  {
    id: 'fort-drum',
    name: 'Fort Drum',
    coordinates: { latitude: 44.0582, longitude: -75.7867, altitude: 200 },
    description: 'Cold weather training and testing facility',
    testType: 'environmental',
    facility: 'Army Test and Evaluation Command',
    status: 'active',
    testCases: ['TEST-020'],
    environment: {
      temperature: {
        operational: { min: -30, max: 30, unit: 'celsius' },
        storage: { min: -40, max: 40, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 15, cycles: 12 }
      },
      humidity: { relative: 85, absolute: 8, dewPoint: -15, sustained: false, tropical: false },
      precipitation: {
        rain: { intensity: 60, resistance: 'moderate', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 40, temperature: -25 },
        freezingRain: { enabled: true, conditions: 'Winter conditions' }
      },
      particulate: {
        dust: { enabled: false },
        sand: { enabled: false }
      },
      corrosion: {
        saltFog: { enabled: false },
        marine: { enabled: false },
        coastal: { enabled: false }
      },
      altitude: { maxAltitude: 400, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-1.5g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, rail' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 900, uvDegradation: true, heatBuildup: false },
        exposure: { duration: 6, angle: 25 }
      },
      terrain: {
        type: 'Mixed terrain with snow and ice',
        elevation: { mean: 200, range: { min: 100, max: 500 }, slope: 8 },
        surface: { composition: 'Mixed soil and snow', density: 1200, thermalConductivity: 0.8 },
        vegetation: { type: 'Mixed forest and grassland', density: 70, height: 12 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'winter', lunarPhase: 'full', solarActivity: 'low' }
    },
    capabilities: ['Cold weather testing', 'Snow mobility', 'Winter operations', 'Cold start testing'],
    lastTestDate: '2024-01-10',
    nextScheduledTest: '2024-11-15',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: true,
    usdFile: "Alaska.usd"
  },
  {
    id: 'grafenwoehr-gta',
    name: 'Grafenwöhr Training Area (GTA)',
    coordinates: { latitude: 49.7000, longitude: 11.9000, altitude: 430 },
    description: 'Major NATO and U.S. Army training area in Bavaria, Germany, supporting multinational exercises and combined arms training.',
    testType: 'integration',
    facility: 'U.S. Army Garrison Bavaria',
    status: 'active',
    testCases: ['GTA-001', 'GTA-002'],
    environment: {
      temperature: {
        operational: { min: -15, max: 32, unit: 'celsius' },
        storage: { min: -25, max: 45, unit: 'celsius' },
        thermalShock: { enabled: true, transitionRate: 10, cycles: 6 }
      },
      humidity: { relative: 80, absolute: 10, dewPoint: 5, sustained: true, tropical: false },
      precipitation: {
        rain: { intensity: 60, resistance: 'moderate', milStd810h: 'Method 506.6' },
        icing: { enabled: true, thickness: 10, temperature: -3 },
        freezingRain: { enabled: true, conditions: 'Winter conditions' }
      },
      particulate: {
        dust: { enabled: true, concentration: 1.0, particleSize: '0-149μm', milStd810h: 'Method 510.6' },
        sand: { enabled: false }
      },
      corrosion: { saltFog: { enabled: false }, marine: { enabled: false }, coastal: { enabled: false } },
      altitude: { maxAltitude: 500, pressureEffects: false, temperatureGradient: 6.5, thinAir: false },
      vibration: {
        vehicle: { enabled: true, frequency: '5-500Hz', amplitude: '0.5-2g' },
        weaponsFire: { enabled: true, shockLevel: '50g' },
        transportation: { enabled: true, method: 'road, rail' }
      },
      electromagnetic: {
        emi: { enabled: true, milStd461g: true, frequencyRange: '10kHz-18GHz', fieldStrength: '200V/m' },
        emc: { enabled: true, immunity: true, emissions: true }
      },
      solar: {
        radiation: { enabled: true, intensity: 900, uvDegradation: true, heatBuildup: false },
        exposure: { duration: 5, angle: 25 }
      },
      terrain: {
        type: 'Mixed forest, grassland, and rolling hills',
        elevation: { mean: 430, range: { min: 400, max: 500 }, slope: 6 },
        surface: { composition: 'Soil, grass, and forest', density: 1500, thermalConductivity: 1.1 },
        vegetation: { type: 'Mixed forest and grassland', density: 75, height: 10 }
      },
      operationalFactors: { timeOfDay: 'day', season: 'summer', lunarPhase: 'full', solarActivity: 'moderate' }
    },
    capabilities: ['Multinational exercises', 'Combined arms training', 'European terrain testing', 'Live-fire training'],
    lastTestDate: '2024-03-01',
    nextScheduledTest: '2024-06-15',
    milStdCompliance: { milStd810h: true, milStd461g: true, otherStandards: ['MIL-STD-1275', 'MIL-STD-704'] },
    isCold: false,
    usdFile: "GrafenwoehrGTA.usd"
  }
];

export const getLocationById = (id: string): TestLocation | undefined => {
  return testLocations.find(location => location.id === id);
};

export const getLocationsByTestType = (testType: string): TestLocation[] => {
  return testLocations.filter(location => location.testType === testType);
};

export const getLocationsByFacility = (facility: string): TestLocation[] => {
  return testLocations.filter(location => location.facility === facility);
};

export async function fetchLocationMetadata() {
  const res = await axios.get('/api/locations/metadata');
  return res.data;
}

export async function saveLocationMetadata(id: string, updates: { usdFile?: string }) {
  await axios.post('/api/locations/metadata', { id, ...updates });
} 