import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Wifi, WifiOff, RefreshCw, FileText, Settings, Monitor, AlertTriangle, CheckCircle, Loader2, Square, Save } from 'lucide-react';
import IsaacSimIntegration from '../components/IsaacSim/IsaacSimIntegration';
import { useLocation } from 'react-router-dom';
import { exampleTemplates } from './Templates';

function getTemplateFromQuery(search: string) {
  const params = new URLSearchParams(search);
  const templateId = params.get('template');
  if (!templateId) return null;
  // Try to find the template in exampleTemplates (or use your real template source)
  return exampleTemplates.find(t => t.id === templateId) || null;
}

export default function LiveSimulation() {
  const location = useLocation();
  const template = useMemo(() => getTemplateFromQuery(location.search), [location.search]);
  const [selectedDir, setSelectedDir] = useState<string | null>(null);
  const [savedDir, setSavedDir] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // IsaacSim directory state
  const [selectedIsaacSimDir, setSelectedIsaacSimDir] = useState<string | null>(null);
  const [savedIsaacSimDir, setSavedIsaacSimDir] = useState<string | null>(null);
  const [isaacSimLoading, setIsaacSimLoading] = useState(false);
  const [isaacSimSaving, setIsaacSimSaving] = useState(false);
  const [isaacSimError, setIsaacSimError] = useState<string | null>(null);
  const [isaacSimSuccess, setIsaacSimSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadSavedDirectory();
    loadSavedIsaacSimDirectory();
  }, []);

  // Load saved directory from settings
  const loadSavedDirectory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/settings');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const settings = await response.json();
      const savedDirectory = settings.telemetry_data_dir || settings.isaac_sim_data_dir;
      if (savedDirectory) {
        setSavedDir(savedDirectory);
        setSelectedDir(savedDirectory);
      }
    } catch (err) {
      setError(`Failed to load saved directory: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Save selected directory to settings
  const saveDirectory = async () => {
    if (!selectedDir) {
      setError('Please select a directory first');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telemetry_data_dir: selectedDir
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedSettings = await response.json();
      setSavedDir(selectedDir);
      setSuccess('Directory saved successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(`Failed to save directory: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  // Handler for directory selection


  // Load saved IsaacSim directory from settings
  const loadSavedIsaacSimDirectory = async () => {
    try {
      setIsaacSimLoading(true);
      setIsaacSimError(null);
      const response = await fetch('/api/isaac-sim/get-installation-directory');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const savedDirectory = data.directory;
      if (savedDirectory) {
        setSavedIsaacSimDir(savedDirectory);
        setSelectedIsaacSimDir(savedDirectory);
      }
    } catch (err) {
      setIsaacSimError(`Failed to load saved IsaacSim directory: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsaacSimLoading(false);
    }
  };

  // Save selected IsaacSim directory to settings
  const saveIsaacSimDirectory = async () => {
    if (!selectedIsaacSimDir) {
      setIsaacSimError('Please select an IsaacSim directory first');
      return;
    }

    try {
      setIsaacSimSaving(true);
      setIsaacSimError(null);
      setIsaacSimSuccess(null);
      
      const response = await fetch('/api/isaac-sim/set-installation-directory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          directory: selectedIsaacSimDir
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setSavedIsaacSimDir(selectedIsaacSimDir);
      setIsaacSimSuccess('IsaacSim directory saved successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setIsaacSimSuccess(null), 3000);
    } catch (err) {
      setIsaacSimError(`Failed to save IsaacSim directory: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsaacSimSaving(false);
    }
  };



  return (
    <div className="max-w-5xl mx-auto p-8">
      {/* Template summary at the top if available */}
      {template && (
        <div className="mb-6 p-4 rounded-lg border-2 border-accent-600 bg-foundry-900 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-2 py-1 bg-accent-600 text-white text-xs rounded">Selected Template</span>
            <span className="text-lg font-bold text-accent-200">{template.title}</span>
          </div>
          <div className="text-foundry-300 text-sm mb-1">{template.description}</div>
          <div className="flex flex-wrap gap-2 text-xs">
            {template.category && (
              <span className="px-2 py-1 bg-foundry-700 text-foundry-300 rounded">{template.category}</span>
            )}
            {template.status && (
              <span className={`px-2 py-1 rounded ${
                template.status === 'active' ? 'bg-green-600 text-white' :
                template.status === 'draft' ? 'bg-yellow-600 text-white' :
                'bg-gray-600 text-white'
              }`}>
                {template.status}
              </span>
            )}
          </div>
        </div>
      )}
      
      {/* Directory Pickers - Side by Side */}
      <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Directory Picker */}
        <div className="p-4 rounded-lg border border-foundry-700 bg-foundry-800">
          <label className="block text-foundry-100 font-semibold mb-2">Select Data Directory:</label>

          
          {/* Error Display */}
          {error && (
            <div className="mb-4 p-3 bg-error-900 border border-error-700 text-error-400 rounded text-sm">
              {error}
            </div>
          )}

          {/* Success Display */}
          {success && (
            <div className="mb-4 p-3 bg-success-900 border border-success-700 text-success-400 rounded text-sm">
              {success}
            </div>
          )}

          <div className="flex items-center gap-4 mb-3">
            <input
              type="text"
              value={selectedDir || ''}
              onChange={(e) => setSelectedDir(e.target.value)}
              placeholder="Enter data directory path (e.g., C:\path\to\data)"
              className="flex-1 px-3 py-2 bg-foundry-900 border border-foundry-700 rounded text-foundry-100 focus:outline-none focus:ring-2 focus:ring-accent-600"
              disabled={loading}
            />
            <button
              onClick={() => {
                const path = prompt('Enter the full path to your data directory:');
                if (path) {
                  setSelectedDir(path);
                }
              }}
              className="bg-foundry-700 text-foundry-100 border-none rounded px-4 py-2 hover:bg-accent-700 transition-colors font-semibold cursor-pointer"
              disabled={loading}
            >
              Select Directory
            </button>
          </div>

          {selectedDir && (
            <div className="text-foundry-300 text-sm mb-3">
              Selected Directory: <span className="font-semibold text-accent-200">{selectedDir}</span>
            </div>
          )}

          {savedDir && (
            <div className="text-foundry-400 text-sm mb-3">
              Saved Directory: <span className="font-semibold text-accent-300">{savedDir}</span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={saveDirectory}
              disabled={saving || loading || !selectedDir}
              className="flex items-center gap-2 px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Directory
                </>
              )}
            </button>
            
            <button
              onClick={loadSavedDirectory}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-foundry-700 text-foundry-300 rounded hover:bg-foundry-600 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Load Saved
                </>
              )}
            </button>
          </div>
        </div>
        
        {/* IsaacSim Directory Picker */}
        <div className="p-4 rounded-lg border border-foundry-700 bg-foundry-800">
          <label className="block text-foundry-100 font-semibold mb-2">Select IsaacSim Installation Directory:</label>

          
          {/* Error Display */}
          {isaacSimError && (
            <div className="mb-4 p-3 bg-error-900 border border-error-700 text-error-400 rounded text-sm">
              {isaacSimError}
            </div>
          )}

          {/* Success Display */}
          {isaacSimSuccess && (
            <div className="mb-4 p-3 bg-success-900 border border-success-700 text-success-400 rounded text-sm">
              {isaacSimSuccess}
            </div>
          )}

          <div className="flex items-center gap-4 mb-3">
            <input
              type="text"
              value={selectedIsaacSimDir || ''}
              onChange={(e) => setSelectedIsaacSimDir(e.target.value)}
              placeholder="Enter IsaacSim installation path (e.g., C:\IsaacSim45)"
              className="flex-1 px-3 py-2 bg-foundry-900 border border-foundry-700 rounded text-foundry-100 focus:outline-none focus:ring-2 focus:ring-accent-600"
              disabled={isaacSimLoading}
            />
            <button
              onClick={() => {
                const path = prompt('Enter the full path to your IsaacSim installation directory:');
                if (path) {
                  setSelectedIsaacSimDir(path);
                }
              }}
              className="bg-foundry-700 text-foundry-100 border-none rounded px-4 py-2 hover:bg-accent-700 transition-colors font-semibold cursor-pointer"
              disabled={isaacSimLoading}
            >
              Select Directory
            </button>
          </div>

          {selectedIsaacSimDir && (
            <div className="text-foundry-300 text-sm mb-3">
              Selected IsaacSim Directory: <span className="font-semibold text-accent-200">{selectedIsaacSimDir}</span>
            </div>
          )}

          {savedIsaacSimDir && (
            <div className="text-foundry-400 text-sm mb-3">
              Saved IsaacSim Directory: <span className="font-semibold text-accent-300">{savedIsaacSimDir}</span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={saveIsaacSimDirectory}
              disabled={isaacSimSaving || isaacSimLoading || !selectedIsaacSimDir}
              className="flex items-center gap-2 px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isaacSimSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save IsaacSim Directory
                </>
              )}
            </button>
            
            <button
              onClick={loadSavedIsaacSimDirectory}
              disabled={isaacSimLoading}
              className="flex items-center gap-2 px-4 py-2 bg-foundry-700 text-foundry-300 rounded hover:bg-foundry-600 transition-colors"
            >
              {isaacSimLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Load Saved
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* IsaacSim Control panel below */}
      <IsaacSimIntegration />
    </div>
  );
} 