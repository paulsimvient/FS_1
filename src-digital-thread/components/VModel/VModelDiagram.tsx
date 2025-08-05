import { VModelStage } from '../../types/mbse'
import { motion } from 'framer-motion'

interface VModelDiagramProps {
  stages: VModelStage[]
  selectedStage: VModelStage | null
  onStageClick: (stage: VModelStage) => void
  className?: string
}

export default function VModelDiagram({ 
  stages, 
  selectedStage, 
  onStageClick, 
  className = '' 
}: VModelDiagramProps) {
  const getStatusColor = (status: VModelStage['status']) => {
    switch (status) {
      case 'completed':
        return '#10b981'
      case 'in-progress':
        return '#f59e0b'
      case 'blocked':
        return '#ef4444'
      default:
        return '#6b7280'
    }
  }

  const getStageIcon = (stageId: string) => {
    const icons: Record<string, string> = {
      'stakeholder-needs': '',
      'system-requirements': '',
      'high-level-design': '',
      'detailed-design': '',
      'unit-tests': '',
      'integration-tests': '',
      'system-verification': '',
      'operational-validation': ''
    }
    return icons[stageId] || ''
  }

  return (
    <div className={`relative ${className}`}>
      <svg
        width="100%"
        height="600"
        viewBox="0 0 500 500"
        className="w-full h-auto"
      >
        {/* Background grid */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#374151" strokeWidth="0.5" opacity="0.3"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* V-Model center line */}
        <line
          x1="250"
          y1="50"
          x2="250"
          y2="450"
          stroke="#4b5563"
          strokeWidth="2"
          strokeDasharray="5,5"
        />

        {/* Stage nodes */}
        {stages.map((stage) => {
          const isSelected = selectedStage?.id === stage.id
          const statusColor = getStatusColor(stage.status)
          
          return (
            <g key={stage.id}>
              {/* Connection lines */}
              {stage.dependencies.map((depId) => {
                const depStage = stages.find(s => s.id === depId)
                if (!depStage) return null
                
                return (
                  <line
                    key={`${stage.id}-${depId}`}
                    x1={depStage.position.x + 50}
                    y1={depStage.position.y + 25}
                    x2={stage.position.x + 50}
                    y2={stage.position.y + 25}
                    stroke={statusColor}
                    strokeWidth="2"
                    opacity="0.6"
                    markerEnd="url(#arrowhead)"
                  />
                )
              })}

              {/* Stage node */}
              <motion.g
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onStageClick(stage)}
                style={{ cursor: 'pointer' }}
              >
                {/* Background circle */}
                <circle
                  cx={stage.position.x + 50}
                  cy={stage.position.y + 25}
                  r="40"
                  fill={isSelected ? '#1d4ed8' : '#1f2937'}
                  stroke={statusColor}
                  strokeWidth={isSelected ? '3' : '2'}
                  className="transition-all duration-200"
                />

                {/* Progress ring */}
                <circle
                  cx={stage.position.x + 50}
                  cy={stage.position.y + 25}
                  r="35"
                  fill="none"
                  stroke={statusColor}
                  strokeWidth="3"
                  strokeDasharray={`${2 * Math.PI * 35 * stage.progress / 100} ${2 * Math.PI * 35}`}
                  strokeDashoffset={-2 * Math.PI * 35 * 0.25}
                  transform={`rotate(-90 ${stage.position.x + 50} ${stage.position.y + 25})`}
                  opacity="0.8"
                />

                {/* Icon */}
                <text
                  x={stage.position.x + 50}
                  y={stage.position.y + 20}
                  textAnchor="middle"
                  fontSize="16"
                  fill="#ffffff"
                >
                  {getStageIcon(stage.id)}
                </text>

                {/* Progress text */}
                <text
                  x={stage.position.x + 50}
                  y={stage.position.y + 40}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#9ca3af"
                  fontWeight="bold"
                >
                  {stage.progress}%
                </text>
              </motion.g>

              {/* Stage label */}
              <text
                x={stage.position.x + 50}
                y={stage.position.y + 80}
                textAnchor="middle"
                fontSize="12"
                fill="#d1d5db"
                fontWeight="500"
                className="select-none"
              >
                {stage.name}
              </text>
            </g>
          )
        })}

        {/* Arrow marker for connections */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              fill="#6b7280"
            />
          </marker>
        </defs>

        {/* Phase labels */}
        <text
          x="125"
          y="30"
          textAnchor="middle"
          fontSize="14"
          fill="#9ca3af"
          fontWeight="600"
        >
          DECOMPOSITION
        </text>
        <text
          x="375"
          y="30"
          textAnchor="middle"
          fontSize="14"
          fill="#9ca3af"
          fontWeight="600"
        >
          INTEGRATION & VERIFICATION
        </text>
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-foundry-900 border border-foundry-800 rounded-lg p-3">
        <div className="text-sm font-medium text-foundry-300 mb-2">Status Legend</div>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-success-500 rounded-full"></div>
            <span className="text-xs text-foundry-400">Completed</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-warning-500 rounded-full"></div>
            <span className="text-xs text-foundry-400">In Progress</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-error-500 rounded-full"></div>
            <span className="text-xs text-foundry-400">Blocked</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-foundry-500 rounded-full"></div>
            <span className="text-xs text-foundry-400">Not Started</span>
          </div>
        </div>
      </div>
    </div>
  )
} 