import React, { useState } from 'react';
import Online3DViewer from '../components/Online3DViewer';
import { FileText, Settings, RotateCcw } from 'lucide-react';

const Test3DViewer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState('/content/broken_arrow_m2a4_bradley.glb');
  const [showControls, setShowControls] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState('#23272f');

  const sampleFiles = [
    { name: 'Bradley GLB', url: '/content/broken_arrow_m2a4_bradley.glb', format: 'glb' },
    { name: 'Sample OBJ', url: '/content/sample.obj', format: 'obj' },
    { name: 'Sample STL', url: '/content/sample.stl', format: 'stl' },
    { name: 'Sample FBX', url: '/content/sample.fbx', format: 'fbx' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-4">
          <FileText className="h-12 w-12 text-blue-200" />
          <div>
            <h1 className="text-3xl font-bold">Online 3D Viewer Test</h1>
            <p className="text-blue-200 text-lg">Testing the new Online 3D Viewer with multiple formats</p>
          </div>
        </div>
      </div>

      {/* Controls Panel */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <Settings className="h-6 w-6 mr-2 text-gray-600" />
          Viewer Controls
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* File Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select 3D Model
            </label>
            <select
              value={selectedFile}
              onChange={(e) => setSelectedFile(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {sampleFiles.map((file) => (
                <option key={file.url} value={file.url}>
                  {file.name} ({file.format.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Background Color */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Background Color
            </label>
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="w-full h-10 border border-gray-300 rounded-md cursor-pointer"
            />
          </div>

          {/* Show Controls */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Show Controls
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={showControls}
                onChange={(e) => setShowControls(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-600">Display control buttons</span>
            </div>
          </div>

          {/* Auto Rotate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Auto Rotate
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={autoRotate}
                onChange={(e) => setAutoRotate(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-600">Auto-rotate model</span>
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
            Currently viewing: {sampleFiles.find(f => f.url === selectedFile)?.name || 'Unknown file'}
          </p>
        </div>
        
        <Online3DViewer
          fileUrl={selectedFile}
          fileName={sampleFiles.find(f => f.url === selectedFile)?.name || 'model'}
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