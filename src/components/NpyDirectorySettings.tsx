import React, { useState, useEffect, useRef } from 'react';

interface NpyDirectorySettingsProps {
  onDirectoryChange?: (directory: string) => void;
}

const NpyDirectorySettings: React.FC<NpyDirectorySettingsProps> = ({ onDirectoryChange }) => {
  const [npyDirectory, setNpyDirectory] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const dirInputRef = useRef<HTMLInputElement | null>(null);

  // Load current settings on component mount
  useEffect(() => {
    loadSettings();
  }, []);

  // Auto-save when npyDirectory changes
  useEffect(() => {
    if (npyDirectory) {
      saveSettings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npyDirectory]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/settings');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const settings = await response.json();
      setNpyDirectory(settings.npy_data_dir || 'public/telemetry');
    } catch (err) {
      setError(`Failed to load settings: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          npy_data_dir: npyDirectory
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedSettings = await response.json();
      setSuccess('NPY directory setting saved successfully!');
      
      // Call the callback if provided
      if (onDirectoryChange) {
        onDirectoryChange(npyDirectory);
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(`Failed to save settings: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Directory picker handler
  const handleDirectoryPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const firstFile = files[0];
      const pathParts = (firstFile as any).webkitRelativePath?.split('/') || [];
      if (pathParts.length > 1) {
        setNpyDirectory(pathParts[0]);
      } else {
        setNpyDirectory('');
      }
    }
  };

  const handleDirectoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNpyDirectory(e.target.value);
  };

  const resetToDefault = () => {
    setNpyDirectory('public/telemetry');
  };

  return (
    <div className="bg-foundry-800 p-6 rounded-lg border border-foundry-700">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-dashboard-text mb-2">🧪 NPY Directory Settings</h3>
        <p className="text-foundry-400 text-sm">
          Configure the directory where NPY files are stored for analytics and visualization.
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-error-900 border border-error-700 text-error-400 rounded">
          {error}
        </div>
      )}

      {/* Success Display */}
      {success && (
        <div className="mb-4 p-4 bg-success-900 border border-success-700 text-success-400 rounded">
          {success}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label htmlFor="npy-directory" className="block text-sm font-medium text-dashboard-text mb-2">
            NPY Data Directory
          </label>
          <div className="flex gap-2 items-center">
            {/* Directory Picker Button */}
            <button
              type="button"
              className="px-3 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 transition-colors"
              onClick={() => dirInputRef.current?.click()}
              disabled={loading}
            >
              Select Directory
            </button>
            <input
              ref={el => {
                if (el) {
                  dirInputRef.current = el;
                  el.setAttribute('webkitdirectory', '');
                  el.setAttribute('directory', '');
                }
              }}
              type="file"
              style={{ display: 'none' }}
              multiple
              onChange={handleDirectoryPick}
            />
            {/* Fallback text input */}
            <input
              id="npy-directory"
              type="text"
              value={npyDirectory}
              onChange={handleDirectoryChange}
              placeholder="Enter directory path (e.g., public/telemetry)"
              className="flex-1 px-3 py-2 bg-foundry-900 border border-foundry-600 rounded text-dashboard-text placeholder-foundry-500 focus:outline-none focus:border-accent-500"
              disabled={loading}
            />
            <button
              onClick={resetToDefault}
              className="px-3 py-2 bg-foundry-700 text-foundry-300 rounded hover:bg-foundry-600 transition-colors"
              disabled={loading}
            >
              Reset
            </button>
          </div>
          <p className="text-xs text-foundry-500 mt-1">
            Relative path from project root. Directory will be created if it doesn't exist.
          </p>
        </div>

        <div className="flex gap-3">
          {/* Save button removed, settings auto-save on change */}
          <button
            onClick={loadSettings}
            disabled={loading}
            className="px-4 py-2 bg-foundry-700 text-foundry-300 rounded hover:bg-foundry-600 transition-colors"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4 p-3 bg-foundry-900 rounded border border-foundry-700">
          <h4 className="text-sm font-medium text-dashboard-text mb-2">Current Configuration</h4>
          <div className="text-sm text-foundry-400">
            <p><strong>NPY Directory:</strong> {npyDirectory || 'Not set'}</p>
            <p className="text-xs mt-1">
              Files will be loaded from: <code className="bg-foundry-800 px-1 rounded">{npyDirectory || 'public/telemetry'}/*.npy</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NpyDirectorySettings; 