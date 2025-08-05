import React from 'react';
import TelemetryStream from '../components/TelemetryStream';

const TelemetryStreamPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foundry-100 mb-2">
            Real-time Telemetry Stream
          </h1>
          <p className="text-foundry-400">
            Monitor live telemetry data from IsaacSim sensors and telemetry files
          </p>
        </div>
        
        <TelemetryStream />
      </div>
    </div>
  );
};

export default TelemetryStreamPage; 