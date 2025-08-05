import React, { useState, useEffect } from 'react';
import { testLocations } from '../data/testLocations';
import { TestLocation } from '../types/locations';
import CesiumMap from '../components/CesiumMap';
import { fetchLocationMetadata, saveLocationMetadata } from '../data/testLocations';
import axios from 'axios';

const defaultTestParams = {
  duration: 60, // minutes
  customNotes: '',
};

const TestConditions: React.FC = () => {
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [testParams, setTestParams] = useState(defaultTestParams);
  const [usdFiles, setUsdFiles] = useState<string[]>([]);
  const [validationMsg, setValidationMsg] = useState<string>("");
  const [simStatus, setSimStatus] = useState<string>("");
  const [simJobId, setSimJobId] = useState<string>("");
  const [isSimRunning, setIsSimRunning] = useState(false);
  const [locationMetadata, setLocationMetadata] = useState<Record<string, { usdFile?: string }>>({});

  useEffect(() => {
    axios.get('/api/usd/list').then(res => setUsdFiles(res.data));
    fetchLocationMetadata().then(setLocationMetadata);
  }, []);

  const selectedLocation: TestLocation | undefined = testLocations.find(
    (loc) => loc.id === selectedLocationId
  );

  const getLocationUsdFile = (loc: TestLocation) => locationMetadata[loc.id]?.usdFile || loc.usdFile;

  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLocationId(e.target.value);
  };

  const handleParamChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTestParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleUsdChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!selectedLocation) return;
    const file = e.target.value;
    if (!usdFiles.includes(file)) {
      setValidationMsg('USD file does not exist!');
      return;
    }
    setValidationMsg('');
    try {
      await saveLocationMetadata(selectedLocation.id, { usdFile: file });
      setLocationMetadata(prev => ({ ...prev, [selectedLocation.id]: { ...prev[selectedLocation.id], usdFile: file } }));
    } catch {
      setValidationMsg('Failed to save USD file selection.');
    }
  };

  const runSimulation = async () => {
    if (!selectedLocation) return;
    setSimStatus("Starting simulation...");
    setIsSimRunning(true);
    const res = await axios.post('/api/sim/run', {
      location_id: selectedLocation.id,
      usd_file: selectedLocation.usdFile
    });
    setSimJobId(res.data.job_id);
    pollSimStatus(res.data.job_id);
  };

  const pollSimStatus = (jobId: string) => {
    const interval = setInterval(async () => {
      const res = await axios.get(`/api/sim/status/${jobId}`);
      setSimStatus(res.data.status);
      if (res.data.status === 'completed' || res.data.status === 'failed' || res.data.status === 'not_found') {
        setIsSimRunning(false);
        clearInterval(interval);
      }
    }, 1000);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div>
        <h3 className="text-lg font-medium text-foundry-100 mb-2">Pick Environment</h3>
        <p className="text-foundry-400">Set terrain, weather, and environmental conditions</p>
      </div>
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left: Environmental/Test Data Panel */}
        <div className="flex-1">
          {selectedLocation && (
            <div className="bg-gray-50 border rounded p-4 space-y-2 mt-2">
              <h4 className="font-semibold mb-1">Environmental Conditions (MIL-STD-810H)</h4>
              {/* Show associated USD file */}
              <div className="mb-2">
                <strong>Associated USD File:</strong> {getLocationUsdFile(selectedLocation)}
                <select value={getLocationUsdFile(selectedLocation)} onChange={handleUsdChange} className="ml-2 p-1 border rounded">
                  <option value="">Select USD file...</option>
                  {usdFiles.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                {validationMsg && <div className="text-red-600 mt-2">{validationMsg}</div>}
                <button
                  className="mt-2 px-4 py-2 bg-green-600 text-white rounded"
                  onClick={runSimulation}
                  disabled={isSimRunning}
                >
                  {isSimRunning ? 'Simulation Running...' : 'Run Simulation'}
                </button>
                {simStatus && <div className="mt-2">Simulation Status: {simStatus}</div>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div><strong>Temperature (Operational):</strong> {selectedLocation.environment.temperature.operational.min}°{selectedLocation.environment.temperature.operational.unit.toUpperCase()} to {selectedLocation.environment.temperature.operational.max}°{selectedLocation.environment.temperature.operational.unit.toUpperCase()}</div>
                <div><strong>Humidity:</strong> {selectedLocation.environment.humidity.relative}% RH</div>
                <div><strong>Rain Resistance:</strong> {selectedLocation.environment.precipitation.rain.resistance} ({selectedLocation.environment.precipitation.rain.intensity} mm/hr)</div>
                <div><strong>Dust:</strong> {selectedLocation.environment.particulate.dust.enabled ? 'Yes' : 'No'}</div>
                <div><strong>Sand:</strong> {selectedLocation.environment.particulate.sand.enabled ? 'Yes' : 'No'}</div>
                <div><strong>Salt Fog:</strong> {selectedLocation.environment.corrosion.saltFog.enabled ? 'Yes' : 'No'}</div>
                <div><strong>Altitude:</strong> {selectedLocation.environment.altitude.maxAltitude} m</div>
                <div><strong>Vibration (Vehicle):</strong> {selectedLocation.environment.vibration.vehicle.enabled ? selectedLocation.environment.vibration.vehicle.frequency : 'N/A'}</div>
                <div><strong>EMI (MIL-STD-461G):</strong> {selectedLocation.environment.electromagnetic.emi.milStd461g ? 'Yes' : 'No'}</div>
                <div><strong>Solar Radiation:</strong> {selectedLocation.environment.solar.radiation.enabled ? `${selectedLocation.environment.solar.radiation.intensity} W/m²` : 'No'}</div>
                <div><strong>Terrain:</strong> {selectedLocation.environment.terrain.type}</div>
                <div><strong>Vegetation:</strong> {selectedLocation.environment.terrain.vegetation.type}</div>
                <div><strong>MIL-STD-810H:</strong> {selectedLocation.milStdCompliance.milStd810h ? '✓' : '✗'}</div>
              </div>
            </div>
          )}
        </div>
        {/* Right: Dropdown above Cesium Globe */}
        <div className="flex-shrink-0 mt-6 md:mt-0 md:ml-4" style={{ minWidth: 400 }}>
          <label className="block font-medium mb-2">Select Test Location</label>
          <select
            value={selectedLocationId}
            onChange={handleLocationChange}
            className="w-full p-2 border rounded mb-4"
          >
            <option value="">Choose a location...</option>
            {testLocations.map(loc => (
              <option key={loc.id} value={loc.id}>
                {loc.name} - {loc.testType.charAt(0).toUpperCase() + loc.testType.slice(1)}
              </option>
            ))}
          </select>
          <CesiumMap selectedLocation={selectedLocation || null} cameraHeight={500} />
        </div>
      </div>
      {/* Editable Test Parameters */}
      <div className="bg-white border rounded p-4 space-y-4 mt-8">
        <h2 className="text-lg font-semibold mb-2">Test Parameters</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Test Duration (minutes)</label>
            <input
              type="number"
              name="duration"
              value={testParams.duration}
              onChange={handleParamChange}
              className="w-full p-2 border rounded"
              min={1}
              max={1440}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Custom Notes</label>
            <textarea
              name="customNotes"
              value={testParams.customNotes}
              onChange={handleParamChange}
              className="w-full p-2 border rounded"
              rows={3}
            />
          </div>
        </div>
      </div>
      {/* Summary Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded p-4 mt-4">
        <h2 className="text-lg font-semibold mb-2">Summary</h2>
        <ul className="list-disc pl-5 text-sm space-y-1">
          <li><strong>Location:</strong> {selectedLocation ? selectedLocation.name : 'Not selected'}</li>
          <li><strong>Test Type:</strong> {selectedLocation ? selectedLocation.testType : 'N/A'}</li>
          <li><strong>Duration:</strong> {testParams.duration} minutes</li>
          <li><strong>Notes:</strong> {testParams.customNotes || 'None'}</li>
        </ul>
      </div>
      {/* Action Buttons */}
      <div className="flex gap-4 mt-6">
        <button className="bg-accent-600 text-white px-4 py-2 rounded hover:bg-accent-700">Save</button>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Use in Scenario</button>
        <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Run Test</button>
      </div>
    </div>
  );
};

export default TestConditions; 