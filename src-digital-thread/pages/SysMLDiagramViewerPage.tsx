import { useState } from 'react'
import { 
  Layers, 
  Search, 
  Filter, 
  Grid, 
  List,
  ChevronDown,
  ChevronRight,
  Upload,
  Download
} from 'lucide-react'
import SysMLDiagramViewer from '../components/SysMLDiagramViewer'
import SysMLImportExport from '../components/SysMLImportExport'
import { SysMLDiagram, SysMLElement, MBSE_Tool } from '../types/mbse'

// Mock data for the diagram viewer page
const mockSysMLDiagrams: SysMLDiagram[] = [
  {
    id: 'armor-bdd',
    name: 'Armor System Block Definition Diagram',
    type: 'bdd',
    tool: 'cameo',
    url: '/diagrams/armor-bdd.png',
    elements: [
      {
        id: 'armor-subsystem',
        name: 'ArmorSubsystem',
        type: 'block',
        diagramType: 'bdd',
        tool: 'cameo',
        url: '/sysml/armor-subsystem',
        children: ['armor-plate', 'cooling-system'],
        properties: { weight: '2.5 tons', material: 'Composite' }
      },
      {
        id: 'armor-plate',
        name: 'ArmorPlate',
        type: 'block',
        diagramType: 'bdd',
        tool: 'cameo',
        url: '/sysml/armor-plate',
        parentId: 'armor-subsystem',
        children: [],
        properties: { thickness: '50mm', material: 'Ceramic' }
      },
      {
        id: 'cooling-system',
        name: 'CoolingSubsystem',
        type: 'block',
        diagramType: 'bdd',
        tool: 'cameo',
        url: '/sysml/cooling-system',
        parentId: 'armor-subsystem',
        children: [],
        properties: { capacity: '15kW', flowRate: '50L/min' }
      }
    ],
    description: 'Shows the decomposition of the armor system into subsystems',
    lastModified: '2024-01-15T10:30:00Z'
  },
  {
    id: 'cooling-ibd',
    name: 'Cooling System Internal Block Diagram',
    type: 'ibd',
    tool: 'cameo',
    url: '/diagrams/cooling-ibd.png',
    elements: [
      {
        id: 'cooling-pump',
        name: 'CoolingPump',
        type: 'block',
        diagramType: 'ibd',
        tool: 'cameo',
        url: '/sysml/cooling-pump',
        children: [],
        properties: { power: '5kW', flowRate: '50L/min' }
      },
      {
        id: 'heat-exchanger',
        name: 'HeatExchanger',
        type: 'block',
        diagramType: 'ibd',
        tool: 'cameo',
        url: '/sysml/heat-exchanger',
        children: [],
        properties: { efficiency: '85%', surfaceArea: '2.5m²' }
      },
      {
        id: 'coolant-tank',
        name: 'CoolantTank',
        type: 'block',
        diagramType: 'ibd',
        tool: 'cameo',
        url: '/sysml/coolant-tank',
        children: [],
        properties: { capacity: '100L', material: 'Aluminum' }
      }
    ],
    description: 'Shows internal connections and interfaces of the cooling system',
    lastModified: '2024-01-14T14:20:00Z'
  },
  {
    id: 'power-bdd',
    name: 'Power System Block Definition Diagram',
    type: 'bdd',
    tool: 'capella',
    url: '/diagrams/power-bdd.png',
    elements: [
      {
        id: 'power-system',
        name: 'PowerSubsystem',
        type: 'block',
        diagramType: 'bdd',
        tool: 'capella',
        url: '/sysml/power-system',
        children: ['engine', 'generator', 'battery'],
        properties: { output: '750kW', voltage: '28V' }
      },
      {
        id: 'engine',
        name: 'Engine',
        type: 'block',
        diagramType: 'bdd',
        tool: 'capella',
        url: '/sysml/engine',
        parentId: 'power-system',
        children: [],
        properties: { power: '800kW', fuelType: 'Diesel' }
      },
      {
        id: 'generator',
        name: 'Generator',
        type: 'block',
        diagramType: 'bdd',
        tool: 'capella',
        url: '/sysml/generator',
        parentId: 'power-system',
        children: [],
        properties: { output: '750kW', efficiency: '92%' }
      }
    ],
    description: 'Shows the power system architecture and components',
    lastModified: '2024-01-13T09:15:00Z'
  },
  {
    id: 'requirements-diagram',
    name: 'System Requirements Diagram',
    type: 'req',
    tool: 'rhapsody',
    url: '/diagrams/requirements-diagram.png',
    elements: [
      {
        id: 'req-001',
        name: 'REQ-001: Armor Protection',
        type: 'requirement',
        diagramType: 'req',
        tool: 'rhapsody',
        url: '/sysml/req-001',
        children: [],
        properties: { priority: 'High', status: 'Approved' }
      },
      {
        id: 'req-002',
        name: 'REQ-002: Thermal Management',
        type: 'requirement',
        diagramType: 'req',
        tool: 'rhapsody',
        url: '/sysml/req-002',
        children: [],
        properties: { priority: 'Medium', status: 'Under Review' }
      },
      {
        id: 'req-003',
        name: 'REQ-003: Power Supply',
        type: 'requirement',
        diagramType: 'req',
        tool: 'rhapsody',
        url: '/sysml/req-003',
        children: [],
        properties: { priority: 'High', status: 'Approved' }
      }
    ],
    description: 'Shows system requirements and their relationships',
    lastModified: '2024-01-12T16:45:00Z'
  }
]

export default function SysMLDiagramViewerPage() {
  const [selectedDiagram, setSelectedDiagram] = useState<SysMLDiagram | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTool, setSelectedTool] = useState<MBSE_Tool | 'all'>('all')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['all']))
  const [diagrams, setDiagrams] = useState<SysMLDiagram[]>(mockSysMLDiagrams)
  const [showImportExport, setShowImportExport] = useState(false)

  const filteredDiagrams = diagrams.filter(diagram => {
    const matchesSearch = diagram.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         diagram.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTool = selectedTool === 'all' || diagram.tool === selectedTool
    const matchesType = selectedType === 'all' || diagram.type === selectedType
    return matchesSearch && matchesTool && matchesType
  })

  const handleImport = (importedDiagrams: SysMLDiagram[]) => {
    setDiagrams(prev => [...prev, ...importedDiagrams])
  }

  const handleExport = (diagramsToExport: SysMLDiagram[], format: string) => {
    console.log('Exporting diagrams:', diagramsToExport, 'Format:', format)
    // Handle batch export logic here
  }

  const groupedDiagrams = filteredDiagrams.reduce((acc, diagram) => {
    const category = diagram.type.toUpperCase()
    if (!acc[category]) acc[category] = []
    acc[category].push(diagram)
    return acc
  }, {} as Record<string, SysMLDiagram[]>)

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(category)) {
      newExpanded.delete(category)
    } else {
      newExpanded.add(category)
    }
    setExpandedCategories(newExpanded)
  }

  const getDiagramIcon = (type: string) => {
    switch (type) {
      case 'bdd': return '📦'
      case 'ibd': return '🔗'
      case 'req': return '📋'
      case 'act': return '⚡'
      case 'seq': return '⏱️'
      default: return '📊'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">SysML Diagram Viewer</h1>
          <p className="text-foundry-400 mt-1">Browse and interact with SysML diagrams</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowImportExport(!showImportExport)}
            className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 flex items-center space-x-2"
          >
            {showImportExport ? <Download className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            <span>{showImportExport ? 'Hide' : 'Import/Export'}</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded ${viewMode === 'list' ? 'bg-accent-600 text-white' : 'text-foundry-400 hover:text-foundry-100'}`}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded ${viewMode === 'grid' ? 'bg-accent-600 text-white' : 'text-foundry-400 hover:text-foundry-100'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Import/Export Panel */}
      {showImportExport && (
        <SysMLImportExport
          diagrams={diagrams}
          onImport={handleImport}
          onExport={handleExport}
          className="mb-6"
        />
      )}

      <div className="flex gap-6">
        {/* Left Panel - Diagram Browser */}
        <div className="w-1/3 space-y-4">
          {/* Search and Filters */}
          <div className="bg-foundry-900 p-4 rounded-lg border border-foundry-800 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foundry-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search diagrams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-foundry-800 border border-foundry-700 rounded text-foundry-100 placeholder-foundry-500"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-1">MBSE Tool</label>
                <select
                  value={selectedTool}
                  onChange={(e) => setSelectedTool(e.target.value as MBSE_Tool | 'all')}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-1 text-foundry-100 text-sm"
                >
                  <option value="all">All Tools</option>
                  <option value="cameo">Cameo</option>
                  <option value="capella">Capella</option>
                  <option value="rhapsody">Rhapsody</option>
                  <option value="enterprise-architect">Enterprise Architect</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foundry-300 mb-1">Diagram Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-foundry-800 border border-foundry-700 rounded px-3 py-1 text-foundry-100 text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="bdd">BDD</option>
                  <option value="ibd">IBD</option>
                  <option value="req">Requirements</option>
                  <option value="act">Activity</option>
                  <option value="seq">Sequence</option>
                </select>
              </div>
            </div>
          </div>

          {/* Diagram List */}
          <div className="bg-foundry-900 rounded-lg border border-foundry-800 overflow-hidden">
            <div className="p-4 border-b border-foundry-800">
              <h3 className="text-lg font-medium text-foundry-100">Diagrams ({filteredDiagrams.length})</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {Object.entries(groupedDiagrams).map(([category, diagrams]) => (
                <div key={category}>
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center justify-between p-3 hover:bg-foundry-800 transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{getDiagramIcon(category.toLowerCase())}</span>
                      <span className="text-sm font-medium text-foundry-100">{category}</span>
                      <span className="text-xs text-foundry-400">({diagrams.length})</span>
                    </div>
                    {expandedCategories.has(category) ? (
                      <ChevronDown className="w-4 h-4 text-foundry-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-foundry-400" />
                    )}
                  </button>
                  {expandedCategories.has(category) && (
                    <div className="border-t border-foundry-800">
                      {diagrams.map((diagram) => (
                        <button
                          key={diagram.id}
                          onClick={() => setSelectedDiagram(diagram)}
                          className={`w-full text-left p-3 hover:bg-foundry-800 transition-colors ${
                            selectedDiagram?.id === diagram.id ? 'bg-accent-600 text-white' : 'text-foundry-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm font-medium">{diagram.name}</div>
                              <div className="text-xs text-foundry-400 capitalize">{diagram.tool}</div>
                            </div>
                            <div className="text-xs text-foundry-400">
                              {new Date(diagram.lastModified).toLocaleDateString()}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Diagram Viewer */}
        <div className="flex-1">
          {selectedDiagram ? (
            <SysMLDiagramViewer 
              diagram={selectedDiagram}
              onElementClick={(element) => {
                console.log('Clicked element:', element)
                // Could open a properties panel or navigate to related diagrams
              }}
            />
          ) : (
            <div className="bg-foundry-900 border border-foundry-800 rounded-lg h-96 flex items-center justify-center">
              <div className="text-center">
                <Layers className="w-16 h-16 text-foundry-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foundry-100 mb-2">No Diagram Selected</h3>
                <p className="text-foundry-400">Select a diagram from the list to view it here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 