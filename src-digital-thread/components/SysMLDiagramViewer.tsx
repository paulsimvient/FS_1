import { useState, useRef } from 'react'
import { 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Download, 
  ExternalLink,
  Maximize2,
  Minimize2,
  Upload,
  FileText,
  Image,
  FileDown,
  Settings
} from 'lucide-react'
import { SysMLDiagram, SysMLElement } from '../types/mbse'

interface SysMLDiagramViewerProps {
  diagram: SysMLDiagram
  highlightedElement?: string
  onElementClick?: (element: SysMLElement) => void
  onDiagramUpdate?: (diagram: SysMLDiagram) => void
  className?: string
}

export default function SysMLDiagramViewer({ 
  diagram, 
  highlightedElement, 
  onElementClick,
  onDiagramUpdate,
  className = ''
}: SysMLDiagramViewerProps) {
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [showExportModal, setShowExportModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [exportFormat, setExportFormat] = useState<'png' | 'svg' | 'pdf' | 'xml' | 'xmi'>('png')
  const [exportResolution, setExportResolution] = useState<'standard' | 'high' | 'ultra'>('standard')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3))
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.3))
  const handleReset = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string
          // Parse the uploaded file and update diagram
          console.log('Uploaded file:', file.name, content.substring(0, 100))
          // Here you would parse SysML XML/XMI and update the diagram
          // For now, we'll just show a success message
          alert(`Successfully imported ${file.name}`)
        } catch (error) {
          alert('Error importing file. Please check the format.')
        }
      }
      reader.readAsText(file)
    }
  }

  const handleExport = () => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set resolution based on export settings
    const resolutions = {
      standard: { width: 1920, height: 1080 },
      high: { width: 3840, height: 2160 },
      ultra: { width: 7680, height: 4320 }
    }
    const res = resolutions[exportResolution]
    
    canvas.width = res.width
    canvas.height = res.height

    // Create a mock export (in real implementation, you'd render the actual diagram)
    ctx.fillStyle = '#1f2937'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    ctx.fillStyle = '#ffffff'
    ctx.font = '24px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(`SysML Diagram: ${diagram.name}`, canvas.width / 2, canvas.height / 2)
    ctx.fillText(`Exported as ${exportFormat.toUpperCase()}`, canvas.width / 2, canvas.height / 2 + 40)

    // Download the file
    const link = document.createElement('a')
    link.download = `${diagram.name.replace(/\s+/g, '_')}.${exportFormat}`
    
    if (exportFormat === 'png') {
      link.href = canvas.toDataURL('image/png')
    } else if (exportFormat === 'svg') {
      // Create SVG content
      const svgContent = `
        <svg width="${res.width}" height="${res.height}" xmlns="http://www.w3.org/2000/svg">
          <rect width="100%" height="100%" fill="#1f2937"/>
          <text x="50%" y="50%" text-anchor="middle" fill="white" font-size="24" font-family="Arial">
            SysML Diagram: ${diagram.name}
          </text>
        </svg>
      `
      const blob = new Blob([svgContent], { type: 'image/svg+xml' })
      link.href = URL.createObjectURL(blob)
    } else {
      // For other formats, create a text file
      const content = `SysML Diagram Export\nName: ${diagram.name}\nType: ${diagram.type}\nTool: ${diagram.tool}\nFormat: ${exportFormat}`
      const blob = new Blob([content], { type: 'text/plain' })
      link.href = URL.createObjectURL(blob)
    }
    
    link.click()
    setShowExportModal(false)
  }

  const getDiagramIcon = (type: string) => {
    switch (type) {
      case 'bdd':
        return '📦'
      case 'ibd':
        return '🔗'
      case 'req':
        return '📋'
      case 'act':
        return '⚡'
      case 'seq':
        return '⏱️'
      default:
        return '📊'
    }
  }

  const getDiagramTypeName = (type: string) => {
    switch (type) {
      case 'bdd':
        return 'Block Definition Diagram'
      case 'ibd':
        return 'Internal Block Diagram'
      case 'req':
        return 'Requirements Diagram'
      case 'act':
        return 'Activity Diagram'
      case 'seq':
        return 'Sequence Diagram'
      default:
        return 'Diagram'
    }
  }

  return (
    <>
      <div className={`bg-foundry-900 border border-foundry-800 rounded-lg ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-foundry-800">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{getDiagramIcon(diagram.type)}</div>
            <div>
              <h3 className="text-lg font-medium text-foundry-100">{diagram.name}</h3>
              <p className="text-sm text-foundry-400">{getDiagramTypeName(diagram.type)}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-foundry-400 capitalize">{diagram.tool}</span>
            <div className="w-2 h-2 bg-success-500 rounded-full"></div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between p-3 border-b border-foundry-800">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleZoomOut}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-sm text-foundry-300 min-w-[60px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title="Reset View"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowImportModal(true)}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title="Import Diagram"
            >
              <Upload className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowExportModal(true)}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title="Export Diagram"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button 
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded" 
              title="Open in MBSE Tool"
              onClick={() => {
                // Open in the appropriate MBSE tool
                const toolUrls = {
                  cameo: `cameo://open?diagram=${diagram.id}`,
                  rhapsody: `rhapsody://open?diagram=${diagram.id}`,
                  capella: `capella://open?diagram=${diagram.id}`,
                  'enterprise-architect': `ea://open?diagram=${diagram.id}`
                }
                const url = toolUrls[diagram.tool as keyof typeof toolUrls]
                if (url) {
                  window.open(url, '_blank')
                }
              }}
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Diagram Content */}
        <div className="relative overflow-hidden" style={{ height: isFullscreen ? '70vh' : '400px' }}>
          {/* Mock Diagram Display */}
          <div 
            className="w-full h-full bg-foundry-800 flex items-center justify-center relative"
            style={{
              transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
              transformOrigin: 'center center'
            }}
          >
            {/* Diagram Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-foundry-800 to-foundry-900"></div>
            
            {/* Mock SysML Elements */}
            <div className="relative z-10">
              {diagram.elements.map((element, index) => (
                <div
                  key={element.id}
                  onClick={() => onElementClick?.(element)}
                  className={`absolute cursor-pointer transition-all duration-200 ${
                    highlightedElement === element.id 
                      ? 'ring-2 ring-accent-500 ring-opacity-75' 
                      : 'hover:ring-2 hover:ring-foundry-600'
                  }`}
                  style={{
                    left: `${20 + (index * 25)}%`,
                    top: `${30 + (index * 20)}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  <div className={`
                    px-4 py-2 rounded-lg border-2 text-center min-w-[120px]
                    ${highlightedElement === element.id
                      ? 'bg-accent-600 border-accent-500 text-white'
                      : 'bg-foundry-700 border-foundry-600 text-foundry-100 hover:bg-foundry-600'
                    }
                  `}>
                    <div className="text-xs font-medium mb-1 capitalize">{element.type}</div>
                    <div className="text-sm font-semibold">{element.name}</div>
                    {element.properties && Object.keys(element.properties).length > 0 && (
                      <div className="text-xs text-foundry-300 mt-1">
                        {Object.entries(element.properties).slice(0, 2).map(([key, value]) => (
                          <div key={key}>{key}: {value}</div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Connection Lines (mock) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {diagram.elements.length > 1 && diagram.elements.map((element, index) => {
                if (index === 0) return null
                const prevElement = diagram.elements[index - 1]
                return (
                  <line
                    key={`connection-${index}`}
                    x1={`${20 + ((index - 1) * 25)}%`}
                    y1={`${30 + ((index - 1) * 20)}%`}
                    x2={`${20 + (index * 25)}%`}
                    y2={`${30 + (index * 20)}%`}
                    stroke={highlightedElement ? '#6366f1' : '#4b5563'}
                    strokeWidth="2"
                    strokeDasharray="5,5"
                  />
                )
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-foundry-100">Import SysML Diagram</h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-foundry-400 hover:text-foundry-100"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="border-2 border-dashed border-foundry-700 rounded-lg p-6 text-center">
                <Upload className="w-4 h-4 text-foundry-400 mx-auto mb-2" />
                <p className="text-foundry-300 mb-2">Drag & drop SysML files here</p>
                <p className="text-sm text-foundry-500">Supports: XML, XMI, SVG, PNG</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                >
                  Choose File
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xml,.xmi,.svg,.png,.jpg,.jpeg"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foundry-300">Supported Formats:</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-foundry-400">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-3 h-3" />
                    <span>SysML XML</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FileText className="w-3 h-3" />
                    <span>XMI Export</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Image className="w-3 h-3" />
                    <span>SVG Diagram</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Image className="w-3 h-3" />
                    <span>PNG/JPEG</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-foundry-100">Export SysML Diagram</h3>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-foundry-400 hover:text-foundry-100"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-2">Export Format</label>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as any)}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                >
                  <option value="png">PNG Image</option>
                  <option value="svg">SVG Vector</option>
                  <option value="pdf">PDF Document</option>
                  <option value="xml">SysML XML</option>
                  <option value="xmi">XMI Export</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-2">Resolution</label>
                <select
                  value={exportResolution}
                  onChange={(e) => setExportResolution(e.target.value as any)}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-2 text-foundry-100"
                >
                  <option value="standard">Standard (1920x1080)</option>
                  <option value="high">High (3840x2160)</option>
                  <option value="ultra">Ultra (7680x4320)</option>
                </select>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="flex-1 px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExport}
                  className="flex-1 px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 flex items-center justify-center space-x-2"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Export</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
} 