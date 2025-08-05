import { VModelStage, Requirement, Component, TestCase } from '../../types/mbse'
import { FileText, Code, TestTube, ExternalLink, Calendar, User } from 'lucide-react'

interface StageContextPanelProps {
  stage: VModelStage | null
  requirements: Requirement[]
  components: Component[]
  testCases: TestCase[]
  onRequirementClick: (requirement: Requirement) => void
  onComponentClick: (component: Component) => void
  onTestCaseClick: (testCase: TestCase) => void
}

export default function StageContextPanel({
  stage,
  requirements,
  components,
  testCases,
  onRequirementClick,
  onComponentClick,
  onTestCaseClick
}: StageContextPanelProps) {
  if (!stage) {
    return (
      <div className="card h-full flex items-center justify-center">
        <div className="text-center text-foundry-400">
          <FileText size={48} className="mx-auto mb-4 opacity-50" />
          <p className="text-sm">Select a stage to view details</p>
        </div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'completed': 'status-success',
      'in-progress': 'status-warning',
      'blocked': 'status-error',
      'not-started': 'status-info'
    }
    return statusConfig[status as keyof typeof statusConfig] || 'status-info'
  }

  const stageRequirements = requirements.filter(req => 
    stage.requirements.includes(req.id)
  )
  const stageComponents = components.filter(comp => 
    comp.requirements.some(reqId => stage.requirements.includes(reqId))
  )
  const stageTests = testCases.filter(test => 
    test.requirements.some(reqId => stage.requirements.includes(reqId))
  )

  return (
    <div className="card h-full overflow-y-auto">
      {/* Stage Header */}
      <div className="border-b border-foundry-800 pb-4 mb-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-foundry-100">{stage.name}</h3>
          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(stage.status)}`}>
            {stage.status.replace('-', ' ').toUpperCase()}
          </span>
        </div>
        <p className="text-foundry-400 text-sm mb-3">{stage.description}</p>
        
        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-foundry-400 mb-1">
            <span>Progress</span>
            <span>{stage.progress}%</span>
          </div>
          <div className="w-full bg-foundry-800 rounded-full h-2">
            <div 
              className="bg-accent-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${stage.progress}%` }}
            ></div>
          </div>
        </div>

        {/* Stage Metadata */}
        <div className="grid grid-cols-2 gap-4 text-xs text-foundry-400">
          <div className="flex items-center space-x-2">
            <Calendar size={14} />
            <span>Phase: {stage.phase}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FileText size={14} />
            <span>{stage.artifacts.length} artifacts</span>
          </div>
        </div>
      </div>

      {/* Artifacts Section */}
      {stage.artifacts.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-foundry-300 mb-3 flex items-center">
            <FileText size={16} className="mr-2" />
            Artifacts
          </h4>
          <div className="space-y-2">
            {stage.artifacts.map((artifact) => (
              <div key={artifact.id} className="bg-foundry-800 rounded-md p-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h5 className="text-sm font-medium text-foundry-100 mb-1">
                      {artifact.name}
                    </h5>
                    <p className="text-xs text-foundry-400 mb-2">{artifact.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-foundry-500">
                      <span>{artifact.format}</span>
                      <span>{(artifact.size / 1024 / 1024).toFixed(1)} MB</span>
                      <span>{new Date(artifact.modified).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button className="text-accent-400 hover:text-accent-300">
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Requirements Section */}
      {stageRequirements.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-foundry-300 mb-3 flex items-center">
            <FileText size={16} className="mr-2" />
            Requirements ({stageRequirements.length})
          </h4>
          <div className="space-y-2">
            {stageRequirements.map((req) => (
              <div 
                key={req.id} 
                className="bg-foundry-800 rounded-md p-3 cursor-pointer hover:bg-foundry-700 transition-colors"
                onClick={() => onRequirementClick(req)}
              >
                <div className="flex items-start justify-between mb-1">
                  <h5 className="text-sm font-medium text-foundry-100">{req.id}</h5>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(req.status)}`}>
                    {req.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-foundry-400 line-clamp-2">{req.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Components Section */}
      {stageComponents.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-foundry-300 mb-3 flex items-center">
            <Code size={16} className="mr-2" />
            Components ({stageComponents.length})
          </h4>
          <div className="space-y-2">
            {stageComponents.map((comp) => (
              <div 
                key={comp.id} 
                className="bg-foundry-800 rounded-md p-3 cursor-pointer hover:bg-foundry-700 transition-colors"
                onClick={() => onComponentClick(comp)}
              >
                <div className="flex items-start justify-between mb-1">
                  <h5 className="text-sm font-medium text-foundry-100">{comp.name}</h5>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(comp.status)}`}>
                    {comp.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-foundry-400 line-clamp-2">{comp.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tests Section */}
      {stageTests.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-foundry-300 mb-3 flex items-center">
            <TestTube size={16} className="mr-2" />
            Tests ({stageTests.length})
          </h4>
          <div className="space-y-2">
            {stageTests.map((test) => (
              <div 
                key={test.id} 
                className="bg-foundry-800 rounded-md p-3 cursor-pointer hover:bg-foundry-700 transition-colors"
                onClick={() => onTestCaseClick(test)}
              >
                <div className="flex items-start justify-between mb-1">
                  <h5 className="text-sm font-medium text-foundry-100">{test.name}</h5>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(test.status)}`}>
                    {test.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-foundry-400 line-clamp-2">{test.description}</p>
                <div className="mt-2 text-xs text-foundry-500">
                  Type: {test.type}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dependencies Section */}
      {stage.dependencies.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-foundry-300 mb-3">Dependencies</h4>
          <div className="space-y-1">
            {stage.dependencies.map((depId) => (
              <div key={depId} className="text-xs text-foundry-400 bg-foundry-800 rounded px-2 py-1">
                {depId}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
} 