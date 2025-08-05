import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  Database,
  FileText,
  HardDrive,
  Play,
  Square,
  RefreshCw,
  Eye,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  FolderOpen,
  Monitor,
  Zap,
  Settings,
  Wifi,
  WifiOff,
  Signal,
  SignalHigh,
  SignalMedium,
  SignalLow
} from 'lucide-react';
import { useTelemetryDirectory } from '../contexts/TelemetryDirectoryContext';

interface TelemetryStreamProps {
  className?: string;
}

interface TelemetryData {
  sensor_id: string;
  sensor_name: string;
  timestamp: number;
  data: any;
  data_type: string;
  quality_score: number;
  metadata: {
    source: string;
    file_timestamp: string;
  };
}

interface SensorStats {
  sensor_id: string;
  sensor_name: string;
  data_count: number;
  last_update: number;
  quality_score: number;
  status: 'active' | 'inactive' | 'error';
}

interface FileStats {
  total_files: number;
  total_size_bytes: number;
  sensor_files: Record<string, {
    count: number;
    total_size_bytes: number;
    files: Array<{
      name: string;
      size_bytes: number;
      modified: string;
    }>;
  }>;
  last_modified: string | null;
}

const TelemetryStream: React.FC<TelemetryStreamProps> = ({ className = '' }) => {
  const { telemetryDirectory } = useTelemetryDirectory();
  const [activeTab, setActiveTab] = useState<'stream' | 'sensors' | 'files' | 'settings'>('stream');
  const [telemetryData, setTelemetryData] = useState<TelemetryData[]>([]);
  const [sensorStats, setSensorStats] = useState<SensorStats[]>([]);
  const [fileStats, setFileStats] = useState<FileStats | null>(null);
  const [availableSensors, setAvailableSensors] = useState<string[]>([]);
  const [selectedSensors, setSelectedSensors] = useState<Set<string>>(new Set());
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [maxDataPoints, setMaxDataPoints] = useState(50);
  const [fileTypeFilter, setFileTypeFilter] = useState<string>("*.*");
  
  const websocketRef = useRef<WebSocket | null>(null);
  // Replace API_BASE and any telemetry path usage with telemetryDirectory where relevant
  // For example, if fetching files:
  // fetch(`${API_BASE}/telemetry/files?directory=${encodeURIComponent(telemetryDirectory)}`)
  // For display, show telemetryDirectory
  const API_BASE = '/api';

  useEffect(() => {
    loadInitialData();
    setupWebSocket();
    
    // Set up periodic refresh of telemetry data
    const refreshInterval = setInterval(() => {
      loadInitialData();
    }, 10000); // Refresh every 10 seconds
    
    return () => {
      if (websocketRef.current) {
        websocketRef.current.close();
      }
      clearInterval(refreshInterval);
    };
  }, []);

  useEffect(() => {
    // Keep only the last maxDataPoints
    if (telemetryData.length > maxDataPoints) {
      setTelemetryData(prev => prev.slice(-maxDataPoints));
    }
  }, [telemetryData, maxDataPoints]);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Load available sensors
      const sensorsResponse = await fetch(`${API_BASE}/telemetry/files/available-sensors`);
      if (sensorsResponse.ok) {
        const sensorsData = await sensorsResponse.json();
        setAvailableSensors(sensorsData.sensors);
        // Auto-select all sensors
        setSelectedSensors(new Set(sensorsData.sensors));
      }

      // Load file stats
      const statsResponse = await fetch(`${API_BASE}/telemetry/files/stats`);
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setFileStats(statsData);
      }

      // Load initial telemetry data from public/telemetry
      const telemetryResponse = await fetch(`${API_BASE}/telemetry/stream?limit=${maxDataPoints}`);
      if (telemetryResponse.ok) {
        const telemetryData = await telemetryResponse.json();
        if (telemetryData.data && telemetryData.data.length > 0) {
          setTelemetryData(telemetryData.data);
          
          // Update sensor stats from loaded data
          const statsMap = new Map<string, SensorStats>();
          telemetryData.data.forEach((data: TelemetryData) => {
            if (!statsMap.has(data.sensor_id)) {
              statsMap.set(data.sensor_id, {
                sensor_id: data.sensor_id,
                sensor_name: data.sensor_name,
                data_count: 0,
                last_update: data.timestamp,
                quality_score: data.quality_score,
                status: 'active'
              });
            }
            const stats = statsMap.get(data.sensor_id)!;
            stats.data_count += 1;
            stats.last_update = Math.max(stats.last_update, data.timestamp);
            stats.quality_score = data.quality_score;
          });
          setSensorStats(Array.from(statsMap.values()));
        }
      }

    } catch (err) {
      // setError('Failed to load telemetry data'); // Temporarily disable error message in UI
      console.error('Error loading telemetry data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const setupWebSocket = () => {
    const ws = new WebSocket('ws://localhost:8080/ws');
    websocketRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      console.log('WebSocket connected');
      
      // Subscribe to all available sensors
      availableSensors.forEach(sensorId => {
        ws.send(JSON.stringify({
          type: 'subscribe_telemetry',
          sensor_id: sensorId
        }));
      });
    };

    ws.onmessage = (event) => {
      if (event.data === "heartbeat") {
        // Optionally handle heartbeat (or just ignore)
        return;
      }
      try {
        const message = JSON.parse(event.data);
        
        if (message.type === 'telemetry_data') {
          const newData: TelemetryData = message.data;
          
          setTelemetryData(prev => {
            const updated = [...prev, newData];
            return updated.slice(-maxDataPoints); // Keep only last N points
          });

          // Update sensor stats
          setSensorStats(prev => {
            const existing = prev.find(s => s.sensor_id === newData.sensor_id);
            if (existing) {
              return prev.map(s => 
                s.sensor_id === newData.sensor_id 
                  ? { ...s, data_count: s.data_count + 1, last_update: newData.timestamp, quality_score: newData.quality_score }
                  : s
              );
            } else {
              return [...prev, {
                sensor_id: newData.sensor_id,
                sensor_name: newData.sensor_name,
                data_count: 1,
                last_update: newData.timestamp,
                quality_score: newData.quality_score,
                status: 'active'
              }];
            }
          });
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      console.log('WebSocket disconnected');
      // Try to reconnect after 5 seconds
      setTimeout(setupWebSocket, 5000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };
  };

  const subscribeToSensor = (sensorId: string) => {
    if (websocketRef.current && websocketRef.current.readyState === WebSocket.OPEN) {
      websocketRef.current.send(JSON.stringify({
        type: 'subscribe_telemetry',
        sensor_id: sensorId
      }));
    }
  };

  const unsubscribeFromSensor = (sensorId: string) => {
    if (websocketRef.current && websocketRef.current.readyState === WebSocket.OPEN) {
      websocketRef.current.send(JSON.stringify({
        type: 'unsubscribe_telemetry',
        sensor_id: sensorId
      }));
    }
  };

  const toggleSensor = (sensorId: string) => {
    const newSelected = new Set(selectedSensors);
    if (newSelected.has(sensorId)) {
      newSelected.delete(sensorId);
      unsubscribeFromSensor(sensorId);
    } else {
      newSelected.add(sensorId);
      subscribeToSensor(sensorId);
    }
    setSelectedSensors(newSelected);
  };

  const clearData = () => {
    setTelemetryData([]);
    setSensorStats([]);
  };

  const loadTelemetryFile = async (filename: string) => {
    try {
      setIsLoading(true);
      setError('');
      
      const response = await fetch(`${API_BASE}/telemetry/files/load?filename=${encodeURIComponent(filename)}`, {
        method: 'POST',
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log(`Successfully loaded ${result.data_count} data points from ${filename}`);
        // The data will be streamed via WebSocket, so we don't need to update state here
      } else {
        const errorData = await response.json();
        setError(`Failed to load file: ${errorData.detail || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error loading telemetry file:', err);
      setError('Failed to load telemetry file');
    } finally {
      setIsLoading(false);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleTimeString();
  };

  const getSensorIcon = (sensorId: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'lidar_front': <SignalHigh className="w-4 h-4" />,
      'camera_rgb': <Eye className="w-4 h-4" />,
      'radar_front': <Signal className="w-4 h-4" />,
      'gps': <BarChart3 className="w-4 h-4" />,
      'imu': <Activity className="w-4 h-4" />
    };
    return iconMap[sensorId] || <Database className="w-4 h-4" />;
  };

  const getSensorColor = (sensorId: string) => {
    const colorMap: Record<string, string> = {
      'lidar_front': 'bg-blue-500',
      'camera_rgb': 'bg-green-500',
      'radar_front': 'bg-purple-500',
      'gps': 'bg-yellow-500',
      'imu': 'bg-red-500'
    };
    return colorMap[sensorId] || 'bg-gray-500';
  };

  const getQualityColor = (score: number) => {
    if (score >= 0.9) return 'text-green-400';
    if (score >= 0.7) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className={`bg-foundry-900 border border-foundry-800 rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-foundry-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Wifi className={`w-6 h-6 ${isConnected ? 'text-green-400' : 'text-red-400'}`} />
            <div>
              <h2 className="text-xl font-semibold text-foundry-100">Real-time Telemetry Stream</h2>
              <p className="text-sm text-foundry-400">
                {isConnected ? 'Connected to telemetry data stream' : 'Disconnected from telemetry stream'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={loadInitialData}
              disabled={isLoading}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={clearData}
              className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-foundry-800">
        {[
          { id: 'stream', label: 'Data Stream', icon: <Activity className="w-4 h-4" /> },
          { id: 'sensors', label: 'Sensors', icon: <Signal className="w-4 h-4" /> },
          { id: 'files', label: 'Files', icon: <FileText className="w-4 h-4" /> },
          { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-accent-400 border-b-2 border-accent-400'
                : 'text-foundry-400 hover:text-foundry-100'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6">
        {error && (
          <div className="mb-4 p-3 bg-red-900/20 border border-red-800 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {activeTab === 'stream' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-foundry-100">Live Telemetry Data</h3>
              <div className="flex items-center space-x-4 text-sm text-foundry-400">
                <span>{telemetryData.length} data points</span>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={autoScroll}
                    onChange={(e) => setAutoScroll(e.target.checked)}
                    className="rounded border-foundry-700 bg-foundry-800 text-accent-400"
                  />
                  <span>Auto-scroll</span>
                </label>
              </div>
            </div>

            {telemetryData.length === 0 ? (
              <div className="text-center py-12 text-foundry-400">
                <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No telemetry data received yet</p>
                <p className="text-sm">Data will appear here when sensors are active</p>
              </div>
            ) : (
              <div className="bg-foundry-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-foundry-700 sticky top-0">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Sensor</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Type</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Timestamp</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Quality</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-foundry-300">Data Preview</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-foundry-700">
                      {telemetryData.slice().reverse().map((data, index) => (
                        <tr key={index} className="hover:bg-foundry-750 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${getSensorColor(data.sensor_id)}`} />
                              <span className="text-sm font-medium text-foundry-100">{data.sensor_name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-foundry-400 capitalize">{data.data_type}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-foundry-400">{formatTimestamp(data.timestamp)}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-sm font-medium ${getQualityColor(data.quality_score)}`}>
                              {(data.quality_score * 100).toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-foundry-400 max-w-xs truncate">
                              {JSON.stringify(data.data).substring(0, 100)}
                              {JSON.stringify(data.data).length > 100 && '...'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'sensors' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">Sensor Status</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableSensors.map(sensorId => {
                const stats = sensorStats.find(s => s.sensor_id === sensorId);
                const isSelected = selectedSensors.has(sensorId);
                
                return (
                  <div
                    key={sensorId}
                    className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                      isSelected 
                        ? 'border-accent-500 bg-accent-500/10' 
                        : 'border-foundry-700 bg-foundry-800 hover:border-foundry-600'
                    }`}
                    onClick={() => toggleSensor(sensorId)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {getSensorIcon(sensorId)}
                        <span className="font-medium text-foundry-100">
                          {sensorId.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-green-400' : 'bg-gray-500'}`} />
                    </div>
                    
                    {stats ? (
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-foundry-400">Data Count:</span>
                          <span className="text-foundry-100">{stats.data_count}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-foundry-400">Quality:</span>
                          <span className={`font-medium ${getQualityColor(stats.quality_score)}`}>
                            {(stats.quality_score * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-foundry-400">Last Update:</span>
                          <span className="text-foundry-100">{formatTimestamp(stats.last_update)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm text-foundry-400">
                        No data received yet
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'files' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">Telemetry Files</h3>
            {/* File Type Filter Dropdown */}
            <div className="mb-4">
              <label className="mr-2 text-foundry-300 font-medium">File Type:</label>
              <select
                value={fileTypeFilter}
                onChange={e => setFileTypeFilter(e.target.value)}
                className="bg-foundry-800 border border-foundry-700 rounded px-2 py-1 text-foundry-100"
              >
                <option value="*.*">All Files (*.*)</option>
                <option value=".json">JSON (*.json)</option>
                <option value=".npy">NumPy (*.npy)</option>
                <option value=".csv">CSV (*.csv)</option>
              </select>
            </div>
            
            {fileStats ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-foundry-800 rounded-lg">
                    <div className="text-2xl font-bold text-foundry-100">{fileStats.total_files}</div>
                    <div className="text-sm text-foundry-400">Total Files</div>
                  </div>
                  <div className="p-4 bg-foundry-800 rounded-lg">
                    <div className="text-2xl font-bold text-foundry-100">{formatBytes(fileStats.total_size_bytes)}</div>
                    <div className="text-sm text-foundry-400">Total Size</div>
                  </div>
                  <div className="p-4 bg-foundry-800 rounded-lg">
                    <div className="text-2xl font-bold text-foundry-100">
                      {fileStats.last_modified ? new Date(fileStats.last_modified).toLocaleDateString() : 'N/A'}
                    </div>
                    <div className="text-sm text-foundry-400">Last Modified</div>
                  </div>
                </div>

                <div className="space-y-3">
                  {Object.entries(fileStats.sensor_files).map(([sensorId, sensorData]) => (
                    <div key={sensorId} className="p-4 bg-foundry-800 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {getSensorIcon(sensorId)}
                          <span className="font-medium text-foundry-100">
                            {sensorId.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        </div>
                        <div className="text-sm text-foundry-400">
                          {sensorData.count} files • {formatBytes(sensorData.total_size_bytes)}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {sensorData.files
                          .filter(file => {
                            if (fileTypeFilter === '*.*') return true;
                            return file.name.toLowerCase().endsWith(fileTypeFilter);
                          })
                          .map((file, index) => (
                            <div key={index} className="flex items-center justify-between text-sm">
                              <span className="text-foundry-400 truncate flex-1 mr-2">{file.name}</span>
                              <span className="text-foundry-100 mr-2">{formatBytes(file.size_bytes)}</span>
                              <button
                                onClick={() => loadTelemetryFile(file.name)}
                                className="px-2 py-1 text-xs bg-accent-600 hover:bg-accent-700 text-white rounded transition-colors"
                                title={`Load ${file.name}`}
                              >
                                Load
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-foundry-400">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No telemetry files found</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">Stream Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-2">
                  Max Data Points
                </label>
                <input
                  type="number"
                  min="10"
                  max="1000"
                  value={maxDataPoints}
                  onChange={(e) => setMaxDataPoints(parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-foundry-800 border border-foundry-700 rounded-lg text-foundry-100 focus:border-accent-500 focus:outline-none"
                />
                <p className="text-sm text-foundry-400 mt-1">
                  Maximum number of data points to keep in memory
                </p>
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={autoScroll}
                    onChange={(e) => setAutoScroll(e.target.checked)}
                    className="rounded border-foundry-700 bg-foundry-800 text-accent-400"
                  />
                  <span className="text-sm font-medium text-foundry-300">Auto-scroll to latest data</span>
                </label>
              </div>

              <div className="pt-4 border-t border-foundry-700">
                <h4 className="text-sm font-medium text-foundry-300 mb-2">Connection Status</h4>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
                  <span className="text-sm text-foundry-400">
                    {isConnected ? 'Connected to WebSocket' : 'Disconnected'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TelemetryStream; 