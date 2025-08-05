export interface EnvironmentalConditions {
  temperature: {
    operational: {
      min: number;
      max: number;
      unit: 'celsius' | 'fahrenheit';
    };
    storage: {
      min: number;
      max: number;
      unit: 'celsius' | 'fahrenheit';
    };
    thermalShock: {
      enabled: boolean;
      transitionRate?: number; // °C/min
      cycles?: number;
    };
  };
  humidity: {
    relative: number; // %
    absolute: number; // g/m³
    dewPoint: number; // °C
    sustained: boolean; // 95% RH sustained testing
    tropical: boolean; // Tropical environment testing
  };
  precipitation: {
    rain: {
      intensity: number; // mm/hr
      resistance: 'none' | 'light' | 'moderate' | 'heavy' | 'immersion';
      milStd810h?: string; // Method 506.6 reference
    };
    icing: {
      enabled: boolean;
      thickness?: number; // mm
      temperature?: number; // °C
    };
    freezingRain: {
      enabled: boolean;
      conditions?: string;
    };
  };
  particulate: {
    dust: {
      enabled: boolean;
      concentration?: number; // g/m³
      particleSize?: string; // μm range
      milStd810h?: string; // Method 510.6 reference
    };
    sand: {
      enabled: boolean;
      concentration?: number; // g/m³
      particleSize?: string; // μm range
    };
  };
  corrosion: {
    saltFog: {
      enabled: boolean;
      concentration?: number; // % NaCl
      duration?: number; // hours
      temperature?: number; // °C
    };
    marine: {
      enabled: boolean;
      conditions?: string;
    };
    coastal: {
      enabled: boolean;
      conditions?: string;
    };
  };
  altitude: {
    maxAltitude: number; // meters
    pressureEffects: boolean;
    temperatureGradient: number; // °C/km
    thinAir: boolean;
  };
  vibration: {
    vehicle: {
      enabled: boolean;
      frequency?: string; // Hz range
      amplitude?: string; // g
    };
    weaponsFire: {
      enabled: boolean;
      shockLevel?: string; // g
    };
    transportation: {
      enabled: boolean;
      method?: string; // road, rail, air, sea
    };
  };
  electromagnetic: {
    emi: {
      enabled: boolean;
      milStd461g: boolean;
      frequencyRange?: string; // Hz
      fieldStrength?: string; // V/m
    };
    emc: {
      enabled: boolean;
      immunity: boolean;
      emissions: boolean;
    };
  };
  solar: {
    radiation: {
      enabled: boolean;
      intensity?: number; // W/m²
      uvDegradation: boolean;
      heatBuildup: boolean;
    };
    exposure: {
      duration: number; // hours
      angle?: number; // degrees
    };
  };
  terrain: {
    type: string;
    elevation: {
      mean: number; // meters
      range: { min: number; max: number };
      slope: number; // degrees
    };
    surface: {
      composition: string;
      density: number; // kg/m³
      thermalConductivity: number; // W/m·K
    };
    vegetation: {
      type: string;
      density: number; // %
      height: number; // meters
    };
  };
  operationalFactors: {
    timeOfDay: 'dawn' | 'day' | 'dusk' | 'night';
    season: 'spring' | 'summer' | 'autumn' | 'winter';
    lunarPhase: 'new' | 'waxing' | 'full' | 'waning';
    solarActivity: 'low' | 'moderate' | 'high';
  };
}

export interface TestLocation {
  id: string;
  name: string;
  coordinates: {
    latitude: number;
    longitude: number;
    altitude: number;
  };
  description: string;
  testType: 'environmental' | 'mobility' | 'ballistic' | 'sensor' | 'communications' | 'integration';
  facility: string;
  status: 'active' | 'planned' | 'completed' | 'maintenance';
  testCases: string[];
  environment: EnvironmentalConditions;
  capabilities: string[];
  lastTestDate?: string;
  nextScheduledTest?: string;
  milStdCompliance: {
    milStd810h: boolean;
    milStd461g: boolean;
    otherStandards: string[];
  };
  isCold?: boolean;
  usdFile?: string;
}

export interface LocationFilter {
  testType?: string[];
  facility?: string[];
  status?: string[];
  environment?: string[];
  milStdCompliance?: string[];
} 