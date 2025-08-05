import { useEffect } from 'react'
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext'
import { mockProject } from '../data/mockData'
import { Layers, Download, ExternalLink, Code, FileText } from 'lucide-react'

export default function SysMLView() {
  const { state, dispatch } = useDigitalTestbed()

  useEffect(() => {
    if (!state.currentProject) {
      dispatch({ type: 'SET_PROJECT', payload: mockProject })
    }
  }, [state.currentProject, dispatch])

  if (!state.currentProject) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foundry-400">Loading project...</div>
      </div>
    )
  }

  const sysmlArtifacts = state.currentProject.vModelStages
    .flatMap(stage => stage.artifacts)
    .filter(artifact => artifact.type === 'sysml')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">SysML Models</h1>
          <p className="text-foundry-400 mt-1">
            System architecture diagrams and SysML models
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-foundry-400">
            {sysmlArtifacts.length} SysML artifacts
          </div>
        </div>
      </div>

      {/* SysML Viewer Placeholder */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foundry-100">System Architecture</h2>
          <div className="flex space-x-2">
            <button className="btn-secondary flex items-center space-x-2">
              <Download size={16} />
              <span>Export</span>
            </button>
            <button className="btn-primary flex items-center space-x-2">
              <ExternalLink size={16} />
              <span>Open in Cameo</span>
            </button>
          </div>
        </div>
        
        {/* Placeholder for SysML Diagram */}
        <div className="bg-foundry-800 border-2 border-dashed border-foundry-700 rounded-lg p-12 text-center">
          <Layers size={64} className="mx-auto mb-4 text-foundry-600" />
          <h3 className="text-lg font-medium text-foundry-300 mb-2">SysML Diagram Viewer</h3>
          <p className="text-foundry-400 mb-4">
            This area would integrate with Cameo Systems Modeler or MagicDraw to display SysML diagrams.
          </p>
          <div className="flex justify-center space-x-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-foundry-700 rounded-lg flex items-center justify-center mb-2">
                <Code size={24} className="text-foundry-400" />
              </div>
              <p className="text-xs text-foundry-400">Block Definition</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-foundry-700 rounded-lg flex items-center justify-center mb-2">
                <FileText size={24} className="text-foundry-400" />
              </div>
              <p className="text-xs text-foundry-400">Sequence Diagram</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-foundry-700 rounded-lg flex items-center justify-center mb-2">
                <Layers size={24} className="text-foundry-400" />
              </div>
              <p className="text-xs text-foundry-400">Activity Diagram</p>
            </div>
          </div>
        </div>
      </div>

      {/* SysML Artifacts List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-foundry-100 mb-4">SysML Artifacts</h2>
        <div className="space-y-3">
          {sysmlArtifacts.map((artifact) => (
            <div key={artifact.id} className="bg-foundry-800 rounded-md p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-accent-600/20 rounded-lg flex items-center justify-center">
                    <Layers size={20} className="text-accent-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foundry-100">{artifact.name}</h3>
                    <p className="text-sm text-foundry-400">{artifact.description}</p>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-foundry-500">
                      <span>{artifact.format}</span>
                      <span>{(artifact.size / 1024 / 1024).toFixed(1)} MB</span>
                      <span>{new Date(artifact.modified).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="text-accent-400 hover:text-accent-300">
                    <ExternalLink size={16} />
                  </button>
                  <button className="text-foundry-400 hover:text-foundry-300">
                    <Download size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Integration Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-foundry-100 mb-3">Cameo Integration</h3>
          <p className="text-foundry-400 text-sm mb-4">
            Connect to Cameo Systems Modeler for real-time SysML model viewing and editing.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              <span className="text-foundry-300">REST API connection</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-success-500 rounded-full"></div>
              <span className="text-foundry-300">Real-time model updates</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-warning-500 rounded-full"></div>
              <span className="text-foundry-300">Diagram export</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-foundry-100 mb-3">Model Types</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <h4 className="font-medium text-foundry-100">Block Definition Diagrams</h4>
                <p className="text-sm text-foundry-400">System structure and components</p>
              </div>
              <span className="text-xs text-foundry-500">BDD</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <h4 className="font-medium text-foundry-100">Internal Block Diagrams</h4>
                <p className="text-sm text-foundry-400">Component interfaces and connections</p>
              </div>
              <span className="text-xs text-foundry-500">IBD</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <h4 className="font-medium text-foundry-100">Sequence Diagrams</h4>
                <p className="text-sm text-foundry-400">System behavior and interactions</p>
              </div>
              <span className="text-xs text-foundry-500">SD</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 