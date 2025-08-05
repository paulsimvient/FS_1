import React, { useState } from 'react';
import Online3DViewer from '../components/Online3DViewer';
import { FileText, Settings, RotateCcw, Shield, Target, Eye } from 'lucide-react';

const Test3DViewer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState('/content/broken_arrow_m2a4_bradley.glb');
  const [showControls, setShowControls] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState('#23272f');

  const xm30Models = [
    { name: 'XM-30 Combat Vehicle (Bradley)', url: '/content/broken_arrow_m2a4_bradley.glb', format: 'glb', description: 'M2A4 Bradley combat vehicle model for XM-30 testing' },
    { name: 'XM-30 Sensor Suite', url: '/content/xm30-sensors.glb', format: 'glb', description: 'XM-30 sensor integration model' },
    { name: 'XM-30 Hull Assembly', url: '/content/xm30-hull.glb', format: 'glb', description: 'XM-30 hull structure with STANAG protection' },
    { name: 'XM-30 Power System', url: '/content/xm30-power.glb', format: 'glb', description: 'XM-30 hybrid-electric power system' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-black rounded-lg p-6 text-white">
        <div className="flex items-center space-x-4">
          <Shield className="h-12 w-12 text-forgesim-teal" />
          <div>
            <h1 className="text-3xl font-bold">ForgeSim XM-30 3D Model Viewer</h1>
            <p className="text-forgesim-teal text-lg">Interactive 3D visualization for XM-30 sensor integration testing</p>
          </div>
        </div>
      </div>

      {/* Controls Panel */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-foundry-100 mb-4 flex items-center">
          <Settings className="h-6 w-6 mr-2 text-forgesim-teal" />
          Viewer Controls
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* File Selection */}
          <div>
            <label className="block text-sm font-medium text-foundry-100 mb-2">
              Select XM-30 Model
            </label>
            <select
              value={selectedFile}
              onChange={(e) => setSelectedFile(e.target.value)}
              className="w-full px-3 py-2 border border-foundry-700 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 bg-foundry-900 text-foundry-100"
            >
              {xm30Models.map((file) => (
                <option key={file.url} value={file.url}>
                  {file.name} ({file.format.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Background Color */}
          <div>
            <label className="block text-sm font-medium text-foundry-100 mb-2">
              Background Color
            </label>
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="w-full h-10 border border-foundry-700 rounded-md cursor-pointer bg-foundry-900"
            />
          </div>

          {/* Show Controls */}
          <div>
            <label className="block text-sm font-medium text-foundry-100 mb-2">
              Show Controls
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={showControls}
                onChange={(e) => setShowControls(e.target.checked)}
                className="h-4 w-4 text-forgesim-teal focus:ring-forgesim-teal border-foundry-700 rounded bg-foundry-900"
              />
              <span className="ml-2 text-sm text-foundry-300">Display control buttons</span>
            </div>
          </div>

          {/* Auto Rotate */}
          <div>
            <label className="block text-sm font-medium text-foundry-100 mb-2">
              Auto Rotate
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={autoRotate}
                onChange={(e) => setAutoRotate(e.target.checked)}
                className="h-4 w-4 text-forgesim-teal focus:ring-forgesim-teal border-foundry-700 rounded bg-foundry-900"
              />
              <span className="ml-2 text-sm text-foundry-300">Auto-rotate model</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Viewer */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <RotateCcw className="h-6 w-6 mr-2 text-blue-600" />
            3D Model Viewer
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Currently viewing: {xm30Models.find(f => f.url === selectedFile)?.name || 'Unknown file'}
          </p>
        </div>
        
        <Online3DViewer
          fileUrl={selectedFile}
          fileName={xm30Models.find(f => f.url === selectedFile)?.name || 'model'}
          width="100%"
          height={500}
          showControls={showControls}
          autoRotate={autoRotate}
          backgroundColor={backgroundColor}
          onLoad={(success) => {
            console.log('Model load result:', success);
          }}
          onError={(error) => {
            console.error('Model load error:', error);
          }}
        />
      </div>

      {/* Supported Formats Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Supported File Formats</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-medium mb-2">Online 3D Viewer Formats:</h4>
            <ul className="space-y-1">
              <li>• Wavefront (.obj)</li>
              <li>• 3D Studio (.3ds)</li>
              <li>• Stereolithography (.stl)</li>
              <li>• glTF (.gltf/.glb)</li>
              <li>• Object File Format (.off)</li>
              <li>• Dotbim (.bim)</li>
              <li>• Rhinoceros 3D (.3dm)</li>
              <li>• Filmbox (.fbx)</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Additional Formats:</h4>
            <ul className="space-y-1">
              <li>• Collada (.dae)</li>
              <li>• VRML (.wrl)</li>
              <li>• 3D Manufacturing Format (.3mf)</li>
              <li>• Additive Manufacturing (.amf)</li>
              <li>• Point Cloud (.laz/.las/.e57)</li>
              <li>• Polygon File Format (.ply)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Usage Instructions */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Usage Instructions</h3>
        <div className="text-sm text-gray-700 space-y-2">
          <p><strong>Mouse Controls:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>Left click + drag: Rotate camera around model</li>
            <li>Right click + drag: Pan camera</li>
            <li>Scroll wheel: Zoom in/out</li>
            <li>Middle click + drag: Orbit camera</li>
          </ul>
          <p className="mt-3"><strong>Keyboard Shortcuts:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>R: Reset camera view</li>
            <li>F: Fit model to view</li>
            <li>W: Toggle wireframe mode</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Test3DViewer; 