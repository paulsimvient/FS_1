import React, { useState, useRef, useEffect } from 'react';

const WebSocketTest: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [jsonlFiles, setJsonlFiles] = useState<Array<{
    name: string;
    size: number;
    size_mb: number;
    last_modified: number;
    last_modified_iso: string;
    directory: string;
    error?: string;
  }>>([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [chunkOffset, setChunkOffset] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);
  const [jsonlData, setJsonlData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const wsRef = useRef<WebSocket | null>(null);

  const logMessage = (msg: string, type: 'info' | 'error' | 'success' = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setMessages(prev => [...prev, `[${timestamp}] ${msg}`]);
  };

  const connect = () => {
    try {
      wsRef.current = new WebSocket('ws://localhost:8080/ws');
      
      wsRef.current.onopen = () => {
        setIsConnected(true);
        logMessage('Connected to WebSocket', 'success');
      };

      wsRef.current.onmessage = (event) => {
        logMessage(`Received: ${event.data}`, 'info');
      };

      wsRef.current.onerror = (error) => {
        logMessage('WebSocket error occurred', 'error');
        console.error('WebSocket error:', error);
      };

      wsRef.current.onclose = () => {
        setIsConnected(false);
        logMessage('WebSocket disconnected', 'error');
      };
    } catch (error) {
      logMessage(`Connection failed: ${error}`, 'error');
    }
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  const sendMessage = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && inputMessage.trim()) {
      wsRef.current.send(inputMessage);
      logMessage(`Sent: ${inputMessage}`, 'info');
      setInputMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  // JSONL chunking functionality
  const fetchFileList = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/telemetry/list-files');
      const data = await response.json();
      if (data.files && data.files.length > 0) {
        setJsonlFiles(data.files);
        setSelectedFile(data.files[0].name);
      } else {
        setJsonlFiles([]);
        setSelectedFile('');
      }
    } catch (error) {
      console.error('Error fetching file list:', error);
      setError('Failed to load file list');
    }
  };

  const loadNextChunk = async () => {
    if (!selectedFile) {
      setError('No file selected');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const url = `http://localhost:8080/api/telemetry/chunk?filename=${encodeURIComponent(selectedFile)}&offset=${chunkOffset}&limit=100`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const chunk = await response.json();
      
      if (!Array.isArray(chunk) || chunk.length === 0) {
        setError('No more data or file not found');
      } else {
        setJsonlData(prev => [...prev, ...chunk]);
        setLoadedCount(prev => prev + chunk.length);
        setChunkOffset(prev => prev + chunk.length);
      }
    } catch (error) {
      console.error('Error loading chunk:', error);
      setError(`Error loading chunk: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetChunks = () => {
    setChunkOffset(0);
    setLoadedCount(0);
    setJsonlData([]);
    setError('');
  };

  useEffect(() => {
    fetchFileList();
  }, []);

  return (
    <div className="space-y-6">
      {/* WebSocket Test Section */}
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">WebSocket Test</h2>
        
        <div className="mb-4">
          <div className="flex items-center gap-4 mb-4">
            <span className="font-semibold">Status:</span>
            <span className={`px-2 py-1 rounded text-sm ${
              isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          
          <div className="flex gap-2 mb-4">
            <button
              onClick={connect}
              disabled={isConnected}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Connect
            </button>
            <button
              onClick={disconnect}
              disabled={!isConnected}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Disconnect
            </button>
            <button
              onClick={clearMessages}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Clear Log
            </button>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              disabled={!isConnected}
              className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
            <button
              onClick={sendMessage}
              disabled={!isConnected || !inputMessage.trim()}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>

        <div className="border border-gray-300 rounded p-4 bg-gray-50 h-64 overflow-y-auto">
          <h3 className="font-semibold mb-2">Message Log:</h3>
          {messages.length === 0 ? (
            <p className="text-gray-500 italic">No messages yet...</p>
          ) : (
            <div className="space-y-1">
              {messages.map((msg, index) => (
                <div key={index} className="text-sm font-mono">
                  {msg}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* JSONL Chunking Section */}
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">JSONL Chunked Loader</h2>
        
        <div className="mb-4">
          <div className="flex gap-2 mb-4">
            <select
              value={selectedFile}
              onChange={(e) => setSelectedFile(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {jsonlFiles.length === 0 ? (
                <option value="">No files found</option>
              ) : (
                jsonlFiles.map(file => (
                  <option key={file.name} value={file.name}>
                    {file.name} ({file.size_mb} MB) - {file.directory || 'root'}
                  </option>
                ))
              )}
            </select>
            <button
              onClick={loadNextChunk}
              disabled={!selectedFile || isLoading}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Loading...' : 'Load Next Chunk'}
            </button>
            <button
              onClick={resetChunks}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Reset
            </button>
          </div>
          
          <div className="flex items-center gap-4 mb-2">
            <span className="text-sm text-gray-600">Loaded lines: {loadedCount}</span>
            {error && <span className="text-sm text-red-600">{error}</span>}
          </div>
          
          {/* File Info Display */}
          {selectedFile && jsonlFiles.find(f => f.name === selectedFile) && (
            <div className="p-3 bg-gray-50 rounded border mb-4">
              <h4 className="font-semibold mb-2">Selected File Info:</h4>
              {(() => {
                const file = jsonlFiles.find(f => f.name === selectedFile)!;
                return (
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="font-medium">Name:</span> {file.name}</div>
                    <div><span className="font-medium">Size:</span> {file.size_mb} MB</div>
                    <div><span className="font-medium">Directory:</span> {file.directory || 'root'}</div>
                    <div><span className="font-medium">Modified:</span> {new Date(file.last_modified_iso).toLocaleString()}</div>
                    {file.error && <div className="col-span-2 text-red-600"><span className="font-medium">Error:</span> {file.error}</div>}
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        <div className="border border-gray-300 rounded p-4 bg-gray-50 h-96 overflow-y-auto">
          <h3 className="font-semibold mb-2">JSONL Data:</h3>
          {jsonlData.length === 0 ? (
            <p className="text-gray-500 italic">No data loaded yet...</p>
          ) : (
            <div className="space-y-2">
              {jsonlData.map((item, index) => (
                <pre key={index} className="text-xs bg-white p-2 rounded border overflow-x-auto">
                  {JSON.stringify(item, null, 2)}
                </pre>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded">
          <h4 className="font-semibold mb-2">Instructions:</h4>
          <ul className="text-sm space-y-1">
            <li>• Select a JSONL file from the dropdown (includes subdirectories)</li>
            <li>• Click "Load Next Chunk" to load 100 lines at a time</li>
            <li>• Use "Reset" to start over</li>
            <li>• Data is loaded from public/telemetry directory</li>
            <li>• Files are searched recursively in all subdirectories</li>
            <li>• WebSocket connection works alongside chunked loading</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default WebSocketTest; 