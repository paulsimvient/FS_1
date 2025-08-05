import { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, FileText, Settings, Monitor, AlertTriangle, CheckCircle, Loader2, Square } from 'lucide-react';

const MOCK_LOGS = [
  '[INFO] IsaacSim service initialized.',
  '[INFO] Waiting for simulation start...',
  '[WARN] No GPU detected, running in CPU mode.',
  '[ERROR] Failed to load asset: /assets/vehicle.usd',
  '[INFO] IsaacSim process exited with code 0.',
];

export default function LiveSimulation() {
  const [isRunning, setIsRunning] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [logs, setLogs] = useState<string[]>(MOCK_LOGS);
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'settings'>('overview');
  const [showLogs, setShowLogs] = useState(false);
  const [backendConnected, setBackendConnected] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    const fetchStatus = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/isaac-sim/status');
        if (!res.ok) throw new Error('Failed to fetch status');
        const data = await res.json();
        setIsRunning(data.isaac_sim_running);
        setBackendConnected(true);
      } catch (e: any) {
        setError('Could not connect to backend.');
        setIsRunning(null);
        setBackendConnected(false);
      } finally {
        setLoading(false);
        setLastChecked(new Date());
      }
    };
    fetchStatus();
    interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCheckStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/isaac-sim/status');
      if (!res.ok) throw new Error('Failed to fetch status');
      const data = await res.json();
      setIsRunning(data.isaac_sim_running);
      setBackendConnected(true);
    } catch (e: any) {
      setError('Could not connect to backend.');
      setIsRunning(null);
      setBackendConnected(false);
    } finally {
      setLoading(false);
      setLastChecked(new Date());
    }
  };

  const handleLaunch = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/isaac-sim/launch', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to launch IsaacSim');
      setIsRunning(true);
      setLogs(logs => [...logs, '[INFO] IsaacSim launched.']);
    } catch (e: any) {
      setError('Failed to launch IsaacSim.');
      setLogs(logs => [...logs, '[ERROR] Failed to launch IsaacSim.']);
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/isaac-sim/stop', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to stop IsaacSim');
      setIsRunning(false);
      setLogs(logs => [...logs, '[INFO] IsaacSim stopped.']);
    } catch (e: any) {
      setError('Failed to stop IsaacSim.');
      setLogs(logs => [...logs, '[ERROR] Failed to stop IsaacSim.']);
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = async () => {
    setLoading(true);
    setError(null);
    try {
      await handleStop();
      await handleLaunch();
      setLogs(logs => [...logs, '[INFO] IsaacSim restarted.']);
    } catch {
      setLogs(logs => [...logs, '[ERROR] Failed to restart IsaacSim.']);
    } finally {
      setLoading(false);
    }
  };

  // Tab content renderers
  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-foundry-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-foundry-300">Backend Status</h3>
            <div className={`w-2 h-2 rounded-full ${backendConnected ? 'bg-green-400' : 'bg-red-400'}`} />
          </div>
          <p className={`text-lg font-semibold ${backendConnected ? 'text-green-400' : 'text-red-400'}`}>{backendConnected ? 'Connected' : 'Disconnected'}</p>
          {lastChecked && <p className="text-xs text-foundry-500 mt-1">Last checked: {lastChecked.toLocaleTimeString()}</p>}
        </div>
        <div className="bg-foundry-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-foundry-300">Simulation Status</h3>
            <div className={`w-2 h-2 rounded-full ${isRunning === true ? 'bg-green-400' : isRunning === false ? 'bg-red-400' : 'bg-yellow-400'}`} />
          </div>
          <p className={`text-lg font-semibold ${isRunning === true ? 'text-green-400' : isRunning === false ? 'text-red-400' : 'text-yellow-400'}`}>{isRunning === null ? 'Status unknown' : isRunning ? 'Running' : 'Not running'}</p>
        </div>
      </div>
    </div>
  );

  const renderLogs = () => (
    <div className="bg-foundry-800 rounded-lg p-4 max-h-64 overflow-y-auto text-xs text-green-200 font-mono">
      {logs.length === 0 ? <div>No logs available.</div> : logs.slice(-20).map((line, i) => <div key={i}>{line}</div>)}
    </div>
  );

  const renderSettings = () => (
    <div className="bg-foundry-800 rounded-lg p-4 text-foundry-300">
      <div className="text-sm">Settings panel (coming soon)</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-foundry-950 flex flex-col items-center justify-center p-6">
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg w-full max-w-2xl shadow-lg">
        {/* Header */}
        <div className="p-6 border-b border-foundry-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${backendConnected ? 'bg-green-600' : 'bg-red-600'}`}>
                {backendConnected ? <Wifi className="w-4 h-4 text-white" /> : <WifiOff className="w-4 h-4 text-white" />}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-foundry-100">IsaacSim Control</h2>
                <p className="text-sm text-foundry-400">{backendConnected ? 'Connected to IsaacSim backend' : 'Disconnected from IsaacSim backend'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCheckStatus}
                disabled={loading}
                className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded-lg transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={handleLaunch}
                disabled={loading || isRunning === true}
                className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                Launch IsaacSim
              </button>
              <button
                onClick={handleRestart}
                disabled={loading}
                className="px-3 py-1 text-sm bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                Restart IsaacSim
              </button>
              <button
                onClick={handleStop}
                disabled={loading || !Boolean(isRunning)}
                className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                Stop IsaacSim
              </button>
            </div>
          </div>
        </div>
        {/* Tabs */}
        <div className="flex border-b border-foundry-800">
          {[
            { id: 'overview', label: 'Overview', icon: <Monitor className="w-4 h-4" /> },
            { id: 'logs', label: 'Logs', icon: <FileText className="w-4 h-4" /> },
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
            <div className="mb-4 p-3 bg-red-900/20 border border-red-800 rounded-lg text-red-400 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 mr-2" />
              <span>{error}</span>
            </div>
          )}
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'logs' && renderLogs()}
          {activeTab === 'settings' && renderSettings()}
        </div>
        {/* Troubleshooting Tips */}
        <div className="w-full bg-foundry-800 border-t border-foundry-800 rounded-b-lg p-4 text-foundry-400 text-xs">
          <b>Troubleshooting Tips:</b>
          <ul className="list-disc ml-5 mt-1">
            <li>If you see <b>Status unknown</b>, make sure the backend server is running and accessible.</li>
            <li>If IsaacSim fails to launch, check your system resources and backend logs.</li>
            <li>Use <b>Logs</b> to see recent IsaacSim or backend messages.</li>
            <li>Try <b>Restart IsaacSim</b> if it appears unresponsive.</li>
            <li>For persistent issues, restart your machine and check network/firewall settings.</li>
          </ul>
        </div>
      </div>
    </div>
  );
} 