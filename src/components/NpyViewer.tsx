import React, { useState, useEffect } from 'react';
import NpyDirectorySettings from './NpyDirectorySettings';

interface NpyFile {
  name: string;
  size: number;
  size_mb: number;
  last_modified: number;
  last_modified_iso: string;
  error?: string;
}

interface NpyStatistics {
  shape: number[];
  dtype: string;
  min_value: number | null;
  max_value: number | null;
  mean_value: number | null;
  std_value: number | null;
  total_pixels: number;
  valid_pixels: number;
  invalid_pixels: number;
  file_size: number;
}

interface NpyProcessResult {
  filename: string;
  image_base64: string;
  statistics: NpyStatistics;
  success: boolean;
}

const NpyViewer: React.FC = () => {
  const [files, setFiles] = useState<NpyFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('');
  const [processedData, setProcessedData] = useState<NpyProcessResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [showSettings, setShowSettings] = useState(false);
  const [currentDirectory, setCurrentDirectory] = useState<string>('public/telemetry');
  const [streamedRows, setStreamedRows] = useState<any[][]>([]);
  const [streaming, setStreaming] = useState(false);

  // Load list of .npy files
  const loadNpyFiles = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/npy/list');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setFiles(data.files || []);
    } catch (err) {
      setError(`Failed to load .npy files: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Process selected .npy file
  const processNpyFile = async (filename: string) => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`/api/npy/process?filename=${encodeURIComponent(filename)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setProcessedData(data);
    } catch (err) {
      setError(`Failed to process .npy file: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (filename: string) => {
    setSelectedFile(filename);
    processNpyFile(filename);
  };

  // Load current directory setting
  const loadCurrentDirectory = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const settings = await response.json();
        setCurrentDirectory(settings.npy_data_dir || 'public/telemetry');
      }
    } catch (err) {
      console.error('Failed to load directory setting:', err);
    }
  };

  // Handle directory change
  const handleDirectoryChange = (newDirectory: string) => {
    setCurrentDirectory(newDirectory);
    loadNpyFiles(); // Reload files after directory change
  };

  // Stream NDJSON rows from backend
  const streamNpyJson = async (filename: string, maxRows = 100) => {
    setStreaming(true);
    setError('');
    setStreamedRows([]);
    try {
      const response = await fetch(`/api/npy/stream-json?filename=${encodeURIComponent(filename)}&chunk_size=1`);
      if (!response.ok || !response.body) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let rows: any[][] = [];
      let buffer = '';
      let done = false;
      while (!done && rows.length < maxRows) {
        const { value, done: streamDone } = await reader.read();
        done = streamDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          let lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (line.trim()) {
              try {
                const row = JSON.parse(line);
                rows.push(row);
                if (rows.length >= maxRows) break;
              } catch (e) {
                // Ignore parse errors
              }
            }
          }
        }
      }
      setStreamedRows(rows);
    } catch (err) {
      setError(`Failed to stream .npy file: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setStreaming(false);
    }
  };

  // Load files on component mount
  useEffect(() => {
    loadCurrentDirectory();
    loadNpyFiles();
  }, []);

  return (
    <div className="p-6 bg-foundry-900 rounded-lg shadow-lg text-dashboard-text">
      <div className="mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-dashboard-text mb-2">🧪 NPY File Viewer</h2>
            <p className="text-foundry-400">
              Load and visualize NumPy (.npy) files with distance data visualization
            </p>
            <p className="text-sm text-foundry-500 mt-1">
              Current directory: <code className="bg-foundry-800 px-1 rounded">{currentDirectory}</code>
            </p>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-3 py-2 bg-foundry-700 text-foundry-300 rounded hover:bg-foundry-600 transition-colors"
          >
            {showSettings ? 'Hide Settings' : 'Directory Settings'}
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-error-900 border border-error-700 text-error-400 rounded">
          {error}
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div className="mb-4 p-4 bg-accent-900 border border-accent-700 text-accent-400 rounded">
          Loading...
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="mb-6">
          <NpyDirectorySettings onDirectoryChange={handleDirectoryChange} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File List Panel */}
        <div className="bg-foundry-800 p-4 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-dashboard-text">Available .npy Files</h3>
            <button
              onClick={loadNpyFiles}
              className="px-3 py-1 bg-accent-600 text-white rounded hover:bg-accent-700 transition-colors"
            >
              Refresh
            </button>
          </div>

          {files.length === 0 ? (
            <div className="text-foundry-400 text-center py-8">
              No .npy files found in {currentDirectory} directory
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {files.map((file) => (
                <div
                  key={file.name}
                  className={`p-3 border rounded cursor-pointer transition-colors ${
                    selectedFile === file.name
                      ? 'border-accent-600 bg-accent-900'
                      : 'border-foundry-700 hover:border-accent-700 hover:bg-foundry-700'
                  }`}
                  onClick={() => handleFileSelect(file.name)}
                >
                  <div className="font-medium text-dashboard-text">{file.name}</div>
                  <div className="text-sm text-foundry-400">
                    Size: {file.size_mb} MB • Modified: {new Date(file.last_modified_iso).toLocaleString()}
                  </div>
                  {file.error && (
                    <div className="text-sm text-error-400">Error: {file.error}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visualization Panel */}
        <div className="bg-foundry-800 p-4 rounded-lg">
          <h3 className="text-lg font-semibold text-dashboard-text mb-4">Visualization</h3>
          
          {processedData ? (
            <div className="space-y-4">
              {/* Image Display */}
              <div className="bg-foundry-900 p-4 rounded border border-foundry-700">
                <h4 className="font-medium text-dashboard-text mb-2">Distance Visualization</h4>
                <img
                  src={`data:image/png;base64,${processedData.image_base64}`}
                  alt={`Visualization of ${processedData.filename}`}
                  className="w-full h-auto rounded border border-foundry-700"
                />
              </div>

              {/* Statistics */}
              <div className="bg-foundry-900 p-4 rounded border border-foundry-700">
                <h4 className="font-medium text-dashboard-text mb-2">File Statistics</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Shape:</span> {processedData.statistics.shape.join(' × ')}
                  </div>
                  <div>
                    <span className="font-medium">Data Type:</span> {processedData.statistics.dtype}
                  </div>
                  <div>
                    <span className="font-medium">Min Value:</span> {processedData.statistics.min_value?.toFixed(3) || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Max Value:</span> {processedData.statistics.max_value?.toFixed(3) || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Mean Value:</span> {processedData.statistics.mean_value?.toFixed(3) || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Std Dev:</span> {processedData.statistics.std_value?.toFixed(3) || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Total Pixels:</span> {processedData.statistics.total_pixels.toLocaleString()}
                  </div>
                  <div>
                    <span className="font-medium">Valid Pixels:</span> {processedData.statistics.valid_pixels.toLocaleString()}
                  </div>
                  <div>
                    <span className="font-medium">Invalid Pixels:</span> {processedData.statistics.invalid_pixels.toLocaleString()}
                  </div>
                  <div>
                    <span className="font-medium">File Size:</span> {(processedData.statistics.file_size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
              </div>

              {/* Streaming NDJSON Table */}
              <div className="bg-foundry-900 p-4 rounded border border-foundry-700">
                <h4 className="font-medium text-dashboard-text mb-2">Streamed Data (First 100 Rows)</h4>
                <button
                  className="px-3 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 transition-colors mb-2"
                  onClick={() => streamNpyJson(selectedFile)}
                  disabled={streaming || !selectedFile}
                >
                  {streaming ? 'Streaming...' : 'Stream NDJSON'}
                </button>
                {streamedRows.length > 0 && (
                  <div className="overflow-x-auto max-h-64 overflow-y-auto mt-2">
                    <table className="min-w-full text-xs text-foundry-300">
                      <tbody>
                        {streamedRows.map((row, i) => (
                          <tr key={i}>
                            {Array.isArray(row)
                              ? row.map((cell, j) => <td key={j} className="px-2 py-1 border border-foundry-700">{cell}</td>)
                              : <td className="px-2 py-1 border border-foundry-700">{JSON.stringify(row)}</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {streaming && <div className="text-accent-400 mt-2">Streaming data...</div>}
              </div>

              {/* Processing Steps */}
              <div className="bg-white p-4 rounded border">
                <h4 className="font-medium text-gray-800 mb-2">Processing Steps</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Load the .npy file using <code className="bg-gray-100 px-1 rounded">np.load()</code></li>
                  <li>Mask out invalid (infinite) values using <code className="bg-gray-100 px-1 rounded">ma.masked_invalid()</code></li>
                  <li>Display with colormap using <code className="bg-gray-100 px-1 rounded">plt.imshow()</code></li>
                  <li>Add colorbar and remove axes for clarity</li>
                  <li>Convert to base64 for web display</li>
                </ol>
              </div>
            </div>
          ) : (
            <div className="text-gray-500 text-center py-8">
              Select a .npy file to view its visualization
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NpyViewer; 