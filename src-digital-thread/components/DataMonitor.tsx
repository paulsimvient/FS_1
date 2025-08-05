import React, { useState, useEffect } from 'react';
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
  Settings
} from 'lucide-react';

interface DataMonitorProps {
  className?: string;
}

interface DataSummary {
  monitoring_active: boolean;
  data_directory: string;
  telemetry_directory: string;
  stats: {
    files_processed: number;
    files_skipped: number;
    last_processed: string | null;
    total_data_points: number;
    start_time: string;
  };
  cache_keys: string[];
  cache_sizes: Record<string, number>;
  subscribers: Record<string, number>;
}

interface DirectoryInfo {
  isaac_sim_directory: {
    path: string;
    exists: boolean;
    file_count: number;
    total_size_bytes: number;
    total_size_mb: number;
    error?: string;
  };
  telemetry_directory: {
    path: string;
    exists: boolean;
    file_count: number;
    total_size_bytes: number;
    total_size_mb: number;
    error?: string;
  };
}

interface CachedData {
  data_type: string;
  data: any[];
  count: number;
}

const DataMonitor: React.FC<DataMonitorProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'data' | 'files' | 'settings'>('overview');
  const [summary, setSummary] = useState<DataSummary | null>(null);
  const [directoryInfo, setDirectoryInfo] = useState<DirectoryInfo | null>(null);
  const [dataTypes, setDataTypes] = useState<string[]>([]);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [cachedData, setCachedData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const API_BASE = '/api';

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Load summary
      const summaryResponse = await fetch(`${API_BASE}/data-monitor/summary`);
      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json();
        setSummary(summaryData);
      }

      // Load directory info
      const dirResponse = await fetch(`${API_BASE}/data-monitor/directory`);
      if (dirResponse.ok) {
        const dirData = await dirResponse.json();
        setDirectoryInfo(dirData);
      }

      // Load data types
      const typesResponse = await fetch(`${API_BASE}/data-monitor/data-types`);
      if (typesResponse.ok) {
        const typesData = await typesResponse.json();
        setDataTypes(typesData.data_types);
      }

    } catch (err) {
      setError('Failed to load data monitor information');
      console.error('Error loading data monitor:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCachedData = async (dataType: string) => {
    try {
      const response = await fetch(`${API_BASE}/data-monitor/data/${dataType}?limit=100`);
      if (response.ok) {
        const data: CachedData = await response.json();
        setCachedData(data.data);
      }
    } catch (err) {
      console.error('Error loading cached data:', err);
    }
  };

  const startMonitoring = async () => {
    try {
      const response = await fetch(`${API_BASE}/data-monitor/start`, { method: 'POST' });
      if (response.ok) {
        await loadData();
      }
    } catch (err) {
      console.error('Error starting monitoring:', err);
    }
  };

  const stopMonitoring = async () => {
    try {
      const response = await fetch(`${API_BASE}/data-monitor/stop`, { method: 'POST' });
      if (response.ok) {
        await loadData();
      }
    } catch (err) {
      console.error('Error stopping monitoring:', err);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusColor = (active: boolean) => {
    return active ? 'text-green-400' : 'text-red-400';
  };

  const getStatusIcon = (active: boolean) => {
    return active ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />;
  };

  return (
    <div className={`bg-foundry-900 border border-foundry-800 rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-foundry-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Monitor className="w-6 h-6 text-accent-400" />
            <div>
              <h2 className="text-xl font-semibold text-foundry-100">IsaacSim Data Monitor</h2>
              <p className="text-sm text-foundry-400">Real-time data directory monitoring</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={loadData}
              disabled={isLoading}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            {summary && (
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-lg ${summary.monitoring_active ? 'bg-green-900/20 text-green-400' : 'bg-red-900/20 text-red-400'}`}>
                {getStatusIcon(summary.monitoring_active)}
                <span className="text-sm font-medium">
                  {summary.monitoring_active ? 'Monitoring Active' : 'Monitoring Inactive'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-foundry-800">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'data', label: 'Data Cache', icon: Database },
          { id: 'files', label: 'Files', icon: FileText },
          { id: 'settings', label: 'Settings', icon: Settings }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-accent-400 border-b-2 border-accent-400 bg-foundry-800/50'
                : 'text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800/30'
            }`}
          >
            <tab.icon className="w-4 h-4" />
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

        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Monitoring Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-foundry-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Activity className="w-5 h-5 text-accent-400" />
                  <div>
                    <p className="text-sm text-foundry-400">Files Processed</p>
                    <p className="text-lg font-semibold text-foundry-100">
                      {summary?.stats.files_processed || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-foundry-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Database className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="text-sm text-foundry-400">Data Points</p>
                    <p className="text-lg font-semibold text-foundry-100">
                      {summary?.stats.total_data_points || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-foundry-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  <div>
                    <p className="text-sm text-foundry-400">Cache Types</p>
                    <p className="text-lg font-semibold text-foundry-100">
                      {summary?.cache_keys.length || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-foundry-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-sm text-foundry-400">Last Processed</p>
                    <p className="text-sm font-semibold text-foundry-100">
                      {summary?.stats.last_processed ? formatTimestamp(summary.stats.last_processed) : 'Never'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Directory Information */}
            {directoryInfo && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-foundry-800 rounded-lg">
                  <div className="flex items-center space-x-2 mb-3">
                    <FolderOpen className="w-4 h-4 text-accent-400" />
                    <h3 className="font-medium text-foundry-100">IsaacSim Data Directory</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Path:</span> {directoryInfo.isaac_sim_directory.path}
                    </p>
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Files:</span> {directoryInfo.isaac_sim_directory.file_count}
                    </p>
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Size:</span> {formatBytes(directoryInfo.isaac_sim_directory.total_size_bytes)}
                    </p>
                    <div className={`flex items-center space-x-2 ${getStatusColor(directoryInfo.isaac_sim_directory.exists)}`}>
                      {getStatusIcon(directoryInfo.isaac_sim_directory.exists)}
                      <span className="text-sm">
                        {directoryInfo.isaac_sim_directory.exists ? 'Directory Accessible' : 'Directory Not Found'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-foundry-800 rounded-lg">
                  <div className="flex items-center space-x-2 mb-3">
                    <HardDrive className="w-4 h-4 text-green-400" />
                    <h3 className="font-medium text-foundry-100">Telemetry Directory</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Path:</span> {directoryInfo.telemetry_directory.path}
                    </p>
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Files:</span> {directoryInfo.telemetry_directory.file_count}
                    </p>
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Size:</span> {formatBytes(directoryInfo.telemetry_directory.total_size_bytes)}
                    </p>
                    <div className={`flex items-center space-x-2 ${getStatusColor(directoryInfo.telemetry_directory.exists)}`}>
                      {getStatusIcon(directoryInfo.telemetry_directory.exists)}
                      <span className="text-sm">
                        {directoryInfo.telemetry_directory.exists ? 'Directory Accessible' : 'Directory Not Found'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Control Buttons */}
            <div className="flex items-center space-x-4">
              <button
                onClick={startMonitoring}
                disabled={summary?.monitoring_active}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Start Monitoring</span>
              </button>
              <button
                onClick={stopMonitoring}
                disabled={!summary?.monitoring_active}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                <Square className="w-4 h-4" />
                <span>Stop Monitoring</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="space-y-4">
            {/* Data Type Selection */}
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium text-foundry-300">Data Type:</label>
              <select
                value={selectedDataType}
                onChange={(e) => {
                  setSelectedDataType(e.target.value);
                  if (e.target.value) {
                    loadCachedData(e.target.value);
                  }
                }}
                className="px-3 py-2 bg-foundry-800 border border-foundry-700 rounded-lg text-foundry-100 focus:outline-none focus:ring-2 focus:ring-accent-400"
              >
                <option value="">Select a data type</option>
                {dataTypes.map((type) => (
                  <option key={type} value={type}>
                    {type} ({summary?.cache_sizes[type] || 0} records)
                  </option>
                ))}
              </select>
            </div>

            {/* Cached Data Display */}
            {selectedDataType && cachedData.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-foundry-100">
                    Cached Data: {selectedDataType}
                  </h3>
                  <span className="text-sm text-foundry-400">
                    {cachedData.length} records
                  </span>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {cachedData.map((record, index) => (
                    <div key={index} className="p-3 bg-foundry-800 rounded-lg mb-2">
                      <pre className="text-xs text-foundry-300 overflow-x-auto">
                        {JSON.stringify(record, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedDataType && cachedData.length === 0 && (
              <div className="text-center py-8 text-foundry-400">
                No cached data available for {selectedDataType}
              </div>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">File Statistics</h3>
            {summary && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-foundry-800 rounded-lg">
                  <h4 className="font-medium text-foundry-100 mb-3">Processing Statistics</h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Files Processed:</span> {summary.stats.files_processed}
                    </p>
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Files Skipped:</span> {summary.stats.files_skipped}
                    </p>
                    <p className="text-foundry-400">
                      <span className="text-foundry-300">Start Time:</span> {formatTimestamp(summary.stats.start_time)}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-foundry-800 rounded-lg">
                  <h4 className="font-medium text-foundry-100 mb-3">Cache Information</h4>
                  <div className="space-y-2 text-sm">
                    {Object.entries(summary.cache_sizes).map(([key, size]) => (
                      <p key={key} className="text-foundry-400">
                        <span className="text-foundry-300">{key}:</span> {size} records
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">Data Monitor Settings</h3>
            <div className="p-4 bg-foundry-800 rounded-lg">
              <p className="text-foundry-400">
                Configuration settings for the data monitor service can be managed through the backend configuration.
              </p>
              <div className="mt-4 space-y-2 text-sm">
                <p className="text-foundry-400">
                  <span className="text-foundry-300">Data Directory:</span> {summary?.data_directory}
                </p>
                <p className="text-foundry-400">
                  <span className="text-foundry-300">Telemetry Directory:</span> {summary?.telemetry_directory}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataMonitor; 