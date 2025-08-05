import React, { useRef, useEffect, useState } from 'react';
// import SimplePeer from 'simple-peer'; // Uncomment if you implement signaling

const SIGNALING_SERVER_URL = 'ws://127.0.0.1:3009/ws';

// Isaac Sim RTC Port Configuration
const ISAAC_SIM_PORTS = {
  // Main RTC ports (TCP/UDP)
  rtcRange1: { start: 47995, end: 48012, protocol: 'TCP/UDP' },
  rtcRange2: { start: 49000, end: 49007, protocol: 'TCP/UDP' },
  // Additional TCP port
  tcpPort: { port: 49100, protocol: 'TCP' }
};

const IsaacSimStream: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isaacSimStatus, setIsaacSimStatus] = useState<'disconnected' | 'connected'>('disconnected');

  useEffect(() => {
    // Connect to Isaac Sim signaling server
    setConnectionStatus('connecting');
    wsRef.current = new WebSocket(SIGNALING_SERVER_URL);

    wsRef.current.onopen = () => {
      console.log('Connected to Isaac Sim signaling server');
      setConnectionStatus('connected');
      setErrorMessage('');
      
      // Identify as frontend client
      wsRef.current?.send(JSON.stringify({
        type: 'identify',
        client_type: 'frontend'
      }));
    };

    wsRef.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        handleSignalingMessage(message);
      } catch (error) {
        console.error('Failed to parse signaling message:', error);
      }
    };

    wsRef.current.onerror = (err) => {
      console.error('WebSocket error:', err);
      setConnectionStatus('error');
      setErrorMessage('Failed to connect to Isaac Sim signaling server. Please ensure the signaling server is running on port 3009.');
    };

    wsRef.current.onclose = () => {
      console.log('Disconnected from Isaac Sim signaling server');
      setConnectionStatus('disconnected');
      setIsaacSimStatus('disconnected');
    };

    // Cleanup
    return () => {
      wsRef.current?.close();
    };
  }, []);

  const handleSignalingMessage = (message: any) => {
    const { type } = message;
    
    switch (type) {
      case 'isaac_sim_status':
        setIsaacSimStatus(message.status);
        console.log('Isaac Sim status:', message.status);
        break;
        
      case 'answer':
        // Handle WebRTC answer from Isaac Sim
        console.log('Received WebRTC answer from Isaac Sim');
        // TODO: Process WebRTC answer
        break;
        
      case 'ice_candidate':
        // Handle ICE candidate from Isaac Sim
        console.log('Received ICE candidate from Isaac Sim');
        // TODO: Process ICE candidate
        break;
        
      case 'error':
        console.error('Signaling server error:', message.message);
        setErrorMessage(message.message);
        break;
        
      default:
        console.log('Unknown signaling message:', message);
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-400';
      case 'connecting': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected to Signaling Server';
      case 'connecting': return 'Connecting to Signaling Server...';
      case 'error': return 'Connection Error';
      default: return 'Disconnected';
    }
  };

  const getIsaacSimStatusColor = () => {
    return isaacSimStatus === 'connected' ? 'text-green-400' : 'text-red-400';
  };

  const getIsaacSimStatusText = () => {
    return isaacSimStatus === 'connected' ? 'Isaac Sim Connected' : 'Isaac Sim Disconnected';
  };

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-lg font-medium text-foundry-100">Isaac Sim RTC Connection</h3>
            <p className={`text-sm ${getStatusColor()}`}>{getStatusText()}</p>
            {errorMessage && (
              <p className="text-sm text-red-400 mt-1">{errorMessage}</p>
            )}
          </div>
          <div className="text-right">
            <div className={`w-3 h-3 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400' : connectionStatus === 'connecting' ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'}`}></div>
          </div>
        </div>
        
        {/* Isaac Sim Status */}
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm ${getIsaacSimStatusColor()}`}>{getIsaacSimStatusText()}</p>
          </div>
          <div className="text-right">
            <div className={`w-3 h-3 rounded-full ${isaacSimStatus === 'connected' ? 'bg-green-400' : 'bg-red-400'}`}></div>
          </div>
        </div>
      </div>

      {/* Port Configuration Info */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
        <h3 className="text-lg font-medium text-foundry-100 mb-3">Required Port Configuration</h3>
        <div className="space-y-2 text-sm text-foundry-300">
          <div className="flex justify-between">
            <span>TCP/UDP 47995:48012:</span>
            <span className="text-green-400">18 ports</span>
          </div>
          <div className="flex justify-between">
            <span>TCP/UDP 49000:49007:</span>
            <span className="text-green-400">8 ports</span>
          </div>
          <div className="flex justify-between">
            <span>TCP 49100:</span>
            <span className="text-green-400">1 port</span>
          </div>
          <div className="border-t border-foundry-700 pt-2 mt-2">
            <div className="flex justify-between font-medium">
              <span>Total:</span>
              <span className="text-green-400">27 ports</span>
            </div>
          </div>
        </div>
        <div className="mt-3 text-xs text-foundry-400">
          💡 Run <code className="bg-foundry-800 px-1 rounded">open-isaac-ports.bat</code> as Administrator to configure ports
        </div>
      </div>

      {/* Video Stream */}
      <div className="bg-black rounded-lg overflow-hidden" style={{ width: '100%', height: 400 }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          controls
          style={{ width: '100%', height: '100%', background: '#000' }}
        />
        <div className="text-white text-center mt-2">
          {isaacSimStatus === 'connected' 
            ? 'Isaac Sim Live Stream (WebRTC ready)' 
            : 'Isaac Sim Live Stream (Waiting for Isaac Sim connection)'}
        </div>
      </div>
    </div>
  );
};

export default IsaacSimStream; 