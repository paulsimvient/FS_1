import React, { useEffect, useRef, useState } from 'react';
import { 
  FileText, 
  Upload, 
  Settings, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut,
  Eye,
  EyeOff,
  Download,
  Info,
  AlertTriangle
} from 'lucide-react';

interface Online3DViewerProps {
  fileUrl?: string;
  fileName?: string;
  width?: number | string;
  height?: number | string;
  showControls?: boolean;
  autoRotate?: boolean;
  backgroundColor?: string;
  onLoad?: (success: boolean) => void;
  onError?: (error: string) => void;
}

const Online3DViewer: React.FC<Online3DViewerProps> = ({
  fileUrl = '/content/broken_arrow_m2a4_bradley.glb',
  fileName = 'broken_arrow_m2a4_bradley.glb',
  width = '100%',
  height = 400,
  showControls = true,
  autoRotate = false,
  backgroundColor = '#23272f',
  onLoad,
  onError
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewerInstance, setViewerInstance] = useState<any>(null);
  const [showInfo, setShowInfo] = useState(false);

  // Supported file formats based on VAMS documentation
  const supportedFormats = [
    'obj', '3ds', 'stl', 'gltf', 'glb', 'off', 'bim', '3dm', 
    'fbx', 'dae', 'wrl', '3mf', 'amf', 'laz', 'las', 'e57', 'ply'
  ];

  const getFileExtension = (filename: string): string => {
    return filename.split('.').pop()?.toLowerCase() || '';
  };

  const isFormatSupported = (filename: string): boolean => {
    const ext = getFileExtension(filename);
    return supportedFormats.includes(ext);
  };

  useEffect(() => {
    if (!containerRef.current || !fileUrl) return;

    const loadViewer = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Check if format is supported
        const fileExt = getFileExtension(fileName);
        if (!isFormatSupported(fileName)) {
          throw new Error(`File format not supported: ${fileExt}`);
        }

        // Import the online-3d-viewer dynamically
        const { Init3DViewerFromUrlList } = await import('online-3d-viewer');
        
        // Clear container
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }

        // Create viewer instance with proper parameters
        const viewer = Init3DViewerFromUrlList(containerRef.current, [fileUrl], {
          backgroundColor: backgroundColor,
          defaultColor: { r: 0.5, g: 0.5, b: 0.5 },
          defaultLineColor: { r: 0.2, g: 0.2, b: 0.2 },
          onModelLoaded: () => {
            console.log('Model loaded successfully');
          }
        });

        setViewerInstance(viewer);
        setIsLoading(false);
        onLoad?.(true);

      } catch (err) {
        console.error('Error loading 3D model:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to load 3D model';
        setError(errorMessage);
        setIsLoading(false);
        onError?.(errorMessage);
        onLoad?.(false);
      }
    };

    loadViewer();

    // Cleanup function
    return () => {
      if (viewerInstance && viewerInstance.viewer) {
        try {
          // Clean up the viewer
          viewerInstance.viewer = null;
        } catch (err) {
          console.warn('Error disposing viewer:', err);
        }
      }
    };
  }, [fileUrl, fileName, width, height, backgroundColor, autoRotate, showControls]);

  const handleResetView = () => {
    if (viewerInstance && viewerInstance.viewer) {
      try {
        viewerInstance.viewer.ResetCamera();
      } catch (err) {
        console.warn('Error resetting view:', err);
      }
    }
  };

  const handleZoomIn = () => {
    if (viewerInstance && viewerInstance.viewer) {
      try {
        // Zoom in by moving camera closer
        const camera = viewerInstance.viewer.GetCamera();
        if (camera) {
          const distance = 0.8; // Zoom factor
          camera.eye = camera.eye.Offset(camera.center.Sub(camera.eye).Normalize().MultiplyScalar(distance), 0);
          viewerInstance.viewer.SetCamera(camera);
        }
      } catch (err) {
        console.warn('Error zooming in:', err);
      }
    }
  };

  const handleZoomOut = () => {
    if (viewerInstance && viewerInstance.viewer) {
      try {
        // Zoom out by moving camera further
        const camera = viewerInstance.viewer.GetCamera();
        if (camera) {
          const distance = 1.2; // Zoom factor
          camera.eye = camera.eye.Offset(camera.center.Sub(camera.eye).Normalize().MultiplyScalar(distance), 0);
          viewerInstance.viewer.SetCamera(camera);
        }
      } catch (err) {
        console.warn('Error zooming out:', err);
      }
    }
  };

  const handleToggleWireframe = () => {
    if (viewerInstance && viewerInstance.viewer) {
      try {
        // Toggle wireframe mode
        const currentSettings = viewerInstance.viewer.GetEdgeSettings();
        const newSettings = {
          showEdges: !currentSettings.showEdges,
          edgeColor: currentSettings.edgeColor,
          edgeThreshold: currentSettings.edgeThreshold
        };
        viewerInstance.viewer.SetEdgeSettings(newSettings);
      } catch (err) {
        console.warn('Error toggling wireframe:', err);
      }
    }
  };

  const handleDownload = () => {
    if (fileUrl) {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileText className="h-5 w-5 text-gray-600" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">3D Model Viewer</h3>
              <p className="text-xs text-gray-500">{fileName}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="File Information"
            >
              <Info className="h-4 w-4" />
            </button>
            <button
              onClick={handleDownload}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Download Model"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Info Panel */}
      {showInfo && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-3">
          <div className="text-sm text-blue-800">
            <p><strong>Format:</strong> {getFileExtension(fileName).toUpperCase()}</p>
            <p><strong>Supported:</strong> {isFormatSupported(fileName) ? 'Yes' : 'No'}</p>
            <p><strong>Supported Formats:</strong> {supportedFormats.join(', ')}</p>
          </div>
        </div>
      )}

      {/* Controls */}
      {showControls && (
        <div className="bg-gray-100 border-b border-gray-200 px-4 py-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleResetView}
              className="flex items-center px-2 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
              title="Reset View"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Reset
            </button>
            <button
              onClick={handleZoomIn}
              className="flex items-center px-2 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="h-3 w-3 mr-1" />
              Zoom In
            </button>
            <button
              onClick={handleZoomOut}
              className="flex items-center px-2 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="h-3 w-3 mr-1" />
              Zoom Out
            </button>
            <button
              onClick={handleToggleWireframe}
              className="flex items-center px-2 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
              title="Toggle Wireframe"
            >
              <Eye className="h-3 w-3 mr-1" />
              Wireframe
            </button>
          </div>
        </div>
      )}

      {/* Viewer Container */}
      <div 
        ref={containerRef}
        style={{ 
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
          backgroundColor: backgroundColor
        }}
        className="relative"
      >
        {/* Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
            <div className="text-center text-white">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
              <p className="text-sm">Loading 3D Model...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-50">
            <div className="text-center text-red-800 p-4">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-600" />
              <p className="text-sm font-medium">Error Loading Model</p>
              <p className="text-xs mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && !viewerInstance && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center text-gray-500">
              <Upload className="h-8 w-8 mx-auto mb-2" />
              <p className="text-sm">No 3D Model Loaded</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Online3DViewer; 