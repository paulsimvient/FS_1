import React, { useState } from 'react';
import NpyViewerPage from './NpyViewerPage';
import TelemetryGraphsPage from './TelemetryGraphsPage';
import AnalyticsView from './AnalyticsView';

const TABS = [
  { id: 'analytics', label: 'Analytics', component: <AnalyticsView /> },
  { id: 'npy', label: 'NPY Viewer', component: <NpyViewerPage /> },
  { id: 'telemetry', label: 'Telemetry Graphs', component: <TelemetryGraphsPage /> },
];

const AnalyticsResultsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('npy');

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-foundry-100 mb-6">Analytics / Results</h1>
      <div className="flex border-b border-foundry-700 mb-6">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 text-lg font-medium transition-colors focus:outline-none ${
              activeTab === tab.id
                ? 'text-accent-400 border-b-2 border-accent-400 bg-foundry-800'
                : 'text-foundry-400 hover:text-foundry-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
        {TABS.find(tab => tab.id === activeTab)?.component}
      </div>
    </div>
  );
};

export default AnalyticsResultsPage; 