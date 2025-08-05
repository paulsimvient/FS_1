import { useState, useRef, useCallback } from 'react'
import { 
  Upload, 
  Download, 
  FileText, 
  Image, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  FolderOpen,
  FileDown,
  Settings,
  Trash2
} from 'lucide-react'
import { SysMLDiagram } from '../types/mbse'

interface SysMLImportExportProps {
  onImport?: (diagrams: SysMLDiagram[]) => void
  onExport?: (diagrams: SysMLDiagram[], format: string) => void
  diagrams?: SysMLDiagram[]
  className?: string
}

export default function SysMLImportExport({ 
  onImport, 
  onExport, 
  diagrams = [], 
  className = '' 
}: SysMLImportExportProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [importProgress, setImportProgress] = useState(0)
  const [exportProgress, setExportProgress] = useState(0)
  const [importStatus, setImportStatus] = useState<'idle' | 'importing' | 'success' | 'error'>('idle')
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle')
  const [selectedDiagrams, setSelectedDiagrams] = useState<Set<string>>(new Set())
  const [exportFormat, setExportFormat] = useState<'png' | 'svg' | 'pdf' | 'xml' | 'xmi'>('png')
  const [exportResolution, setExportResolution] = useState<'standard' | 'high' | 'ultra'>('standard')
  const [showBatchExport, setShowBatchExport] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    handleFiles(files)
  }, [])

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    handleFiles(files)
  }

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return

    setImportStatus('importing')
    setImportProgress(0)

    const supportedFormats = ['.xml', '.xmi', '.svg', '.png', '.jpg', '.jpeg']
    const validFiles = files.filter(file => {
      const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'))
      return supportedFormats.includes(extension)
    })

    if (validFiles.length === 0) {
      setImportStatus('error')
      return
    }

    const importedDiagrams: SysMLDiagram[] = []

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i]
      try {
        const content = await readFileAsText(file)
        
        // Parse the file content (mock implementation)
        const diagram: SysMLDiagram = {
          id: `imported-${Date.now()}-${i}`,
          name: file.name.replace(/\.[^/.]+$/, ''),
          type: 'bdd',
          tool: 'cameo',
          url: URL.createObjectURL(file),
          elements: [],
          description: `Imported from ${file.name}`,
          lastModified: new Date().toISOString()
        }
        
        importedDiagrams.push(diagram)
        setImportProgress(((i + 1) / validFiles.length) * 100)
        
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 200))
      } catch (error) {
        console.error('Error processing file:', file.name, error)
      }
    }

    if (importedDiagrams.length > 0) {
      onImport?.(importedDiagrams)
      setImportStatus('success')
      setTimeout(() => setImportStatus('idle'), 2000)
    } else {
      setImportStatus('error')
    }
  }

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target?.result as string)
      reader.onerror = reject
      reader.readAsText(file)
    })
  }

  const handleBatchExport = async () => {
    if (selectedDiagrams.size === 0) return

    setExportStatus('exporting')
    setExportProgress(0)

    const diagramsToExport = diagrams.filter(d => selectedDiagrams.has(d.id))
    
    for (let i = 0; i < diagramsToExport.length; i++) {
      const diagram = diagramsToExport[i]
      
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Create mock export file
      const content = `SysML Diagram Export\nName: ${diagram.name}\nType: ${diagram.type}\nTool: ${diagram.tool}\nFormat: ${exportFormat}`
      const blob = new Blob([content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      
      const link = document.createElement('a')
      link.href = url
      link.download = `${diagram.name.replace(/\s+/g, '_')}.${exportFormat}`
      link.click()
      
      URL.revokeObjectURL(url)
      setExportProgress(((i + 1) / diagramsToExport.length) * 100)
    }

    setExportStatus('success')
    setTimeout(() => {
      setExportStatus('idle')
      setShowBatchExport(false)
      setSelectedDiagrams(new Set())
    }, 2000)
  }

  const toggleDiagramSelection = (diagramId: string) => {
    const newSelected = new Set(selectedDiagrams)
    if (newSelected.has(diagramId)) {
      newSelected.delete(diagramId)
    } else {
      newSelected.add(diagramId)
    }
    setSelectedDiagrams(newSelected)
  }

  const selectAll = () => {
    setSelectedDiagrams(new Set(diagrams.map(d => d.id)))
  }

  const selectNone = () => {
    setSelectedDiagrams(new Set())
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Import Section */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-foundry-100">Import SysML Diagrams</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1 bg-accent-600 text-white rounded text-sm hover:bg-accent-700"
            >
              Choose Files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".xml,.xmi,.svg,.png,.jpg,.jpeg"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>

        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragOver 
              ? 'border-accent-500 bg-accent-500/10' 
              : 'border-foundry-700 hover:border-foundry-600'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className="w-12 h-12 text-foundry-400 mx-auto mb-4" />
          <p className="text-foundry-300 mb-2">Drag & drop SysML files here</p>
          <p className="text-sm text-foundry-500 mb-4">
            Supports: XML, XMI, SVG, PNG, JPEG files
          </p>
          
          {importStatus === 'importing' && (
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-accent-500" />
                <span className="text-sm text-foundry-300">Importing...</span>
              </div>
              <div className="w-full bg-foundry-800 rounded-full h-2">
                <div 
                  className="bg-accent-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${importProgress}%` }}
                />
              </div>
            </div>
          )}
          
          {importStatus === 'success' && (
            <div className="flex items-center justify-center space-x-2 text-success-500">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">Import completed successfully!</span>
            </div>
          )}
          
          {importStatus === 'error' && (
            <div className="flex items-center justify-center space-x-2 text-error-500">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">Import failed. Please check file formats.</span>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-foundry-400">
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

      {/* Export Section */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-foundry-100">Export SysML Diagrams</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowBatchExport(true)}
              disabled={diagrams.length === 0}
              className="px-3 py-1 bg-accent-600 text-white rounded text-sm hover:bg-accent-700 disabled:opacity-50"
            >
              Batch Export
            </button>
          </div>
        </div>

        {diagrams.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foundry-400">
                {selectedDiagrams.size} of {diagrams.length} diagrams selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={selectAll}
                  className="text-accent-400 hover:text-accent-300 text-xs"
                >
                  Select All
                </button>
                <button
                  onClick={selectNone}
                  className="text-foundry-400 hover:text-foundry-300 text-xs"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {diagrams.map((diagram) => (
                <div
                  key={diagram.id}
                  className={`flex items-center space-x-3 p-3 rounded border cursor-pointer transition-colors ${
                    selectedDiagrams.has(diagram.id)
                      ? 'bg-accent-600/20 border-accent-500'
                      : 'bg-foundry-800 border-foundry-700 hover:bg-foundry-700'
                  }`}
                  onClick={() => toggleDiagramSelection(diagram.id)}
                >
                  <input
                    type="checkbox"
                    checked={selectedDiagrams.has(diagram.id)}
                    onChange={() => toggleDiagramSelection(diagram.id)}
                    className="text-accent-600"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foundry-100">{diagram.name}</div>
                    <div className="text-xs text-foundry-400 capitalize">
                      {diagram.type} • {diagram.tool}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-foundry-400">
            <FolderOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No diagrams available for export</p>
          </div>
        )}
      </div>

      {/* Batch Export Modal */}
      {showBatchExport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-foundry-100">Batch Export</h3>
              <button
                onClick={() => setShowBatchExport(false)}
                className="text-foundry-400 hover:text-foundry-100"
              >
                <X className="w-5 h-5" />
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

              {exportStatus === 'exporting' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin text-accent-500" />
                    <span className="text-sm text-foundry-300">Exporting...</span>
                  </div>
                  <div className="w-full bg-foundry-800 rounded-full h-2">
                    <div 
                      className="bg-accent-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                </div>
              )}
              
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowBatchExport(false)}
                  className="flex-1 px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBatchExport}
                  disabled={selectedDiagrams.size === 0 || exportStatus === 'exporting'}
                  className="flex-1 px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Export {selectedDiagrams.size} Diagrams</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 