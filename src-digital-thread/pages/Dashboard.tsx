import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext'
import { mockProject } from '../data/mockData'
import DataMonitor from '../components/DataMonitor'
import WebSocketTest from '../components/WebSocketTest'
import { 
  GitBranch, 
  FileText, 
  Layers, 
  CheckSquare, 
  TrendingUp,
  Clock,
  Users,
  Activity,
  BarChart3,
  Wifi
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function TraceabilityStatus() {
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

  const project = state.currentProject
  
  // Calculate traceability statistics
  const totalRequirements = project.requirements.length
  const requirementsWithTests = project.requirements.filter(r => 
    project.testCases.some(t => t.requirements.includes(r.id))
  ).length
  const requirementsWithComponents = project.requirements.filter(r => 
    project.components.some(c => c.requirements.includes(r.id))
  ).length
  
  const totalComponents = project.components.length
  const componentsWithTests = project.components.filter(c => 
    project.testCases.some(t => t.components.includes(c.id))
  ).length
  
  const totalTests = project.testCases.length
  const testsWithRequirements = project.testCases.filter(t => t.requirements.length > 0).length

  // Calculate traceability coverage percentages
  const requirementTestCoverage = totalRequirements > 0 ? Math.round((requirementsWithTests / totalRequirements) * 100) : 0
  const requirementComponentCoverage = totalRequirements > 0 ? Math.round((requirementsWithComponents / totalRequirements) * 100) : 0
  const componentTestCoverage = totalComponents > 0 ? Math.round((componentsWithTests / totalComponents) * 100) : 0
  const testRequirementCoverage = totalTests > 0 ? Math.round((testsWithRequirements / totalTests) * 100) : 0

  // Chart data for traceability coverage
  const coverageData = [
    { name: 'Requirements → Tests', coverage: requirementTestCoverage },
    { name: 'Requirements → Components', coverage: requirementComponentCoverage },
    { name: 'Components → Tests', coverage: componentTestCoverage },
    { name: 'Tests → Requirements', coverage: testRequirementCoverage }
  ]

  const quickActions = [
    {
      title: 'V-Model View',
      description: 'Interactive V-Model diagram',
      icon: GitBranch,
      href: '/v-model',
      color: 'bg-accent-600/20 text-accent-400'
    },
    {
      title: 'Requirements',
      description: 'Manage system requirements',
      icon: FileText,
      href: '/requirements',
      color: 'bg-success-600/20 text-success-400'
    },
    {
      title: 'SysML Models',
      description: 'View system architecture',
      icon: Layers,
      href: '/sysml',
      color: 'bg-warning-600/20 text-warning-400'
    },
    {
      title: 'Verification',
      description: 'Test cases and validation',
      icon: CheckSquare,
      href: '/verification',
      color: 'bg-error-600/20 text-error-400'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Traceability Status</h1>
          <p className="text-foundry-400 mt-1">
            Track requirements, components, and test coverage across the system
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-foundry-400">
            Project: {project.name}
          </div>
          <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
        </div>
      </div>

      {/* Traceability Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Requirements → Tests</p>
              <p className="text-2xl font-bold text-foundry-100">{requirementTestCoverage}%</p>
            </div>
            <div className="w-12 h-12 bg-accent-600/20 rounded-lg flex items-center justify-center">
              <TrendingUp size={24} className="text-accent-400" />
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-foundry-800 rounded-full h-2">
              <div 
                className="bg-accent-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${requirementTestCoverage}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Requirements → Components</p>
              <p className="text-2xl font-bold text-foundry-100">{requirementComponentCoverage}%</p>
            </div>
            <div className="w-12 h-12 bg-success-600/20 rounded-lg flex items-center justify-center">
              <CheckSquare size={24} className="text-success-400" />
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-foundry-800 rounded-full h-2">
              <div 
                className="bg-success-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${requirementComponentCoverage}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Components → Tests</p>
              <p className="text-2xl font-bold text-foundry-100">{componentTestCoverage}%</p>
            </div>
            <div className="w-12 h-12 bg-warning-600/20 rounded-lg flex items-center justify-center">
              <Clock size={24} className="text-warning-400" />
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-foundry-800 rounded-full h-2">
              <div 
                className="bg-warning-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${componentTestCoverage}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Tests → Requirements</p>
              <p className="text-2xl font-bold text-foundry-100">{testRequirementCoverage}%</p>
            </div>
            <div className="w-12 h-12 bg-error-600/20 rounded-lg flex items-center justify-center">
              <FileText size={24} className="text-error-400" />
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-foundry-800 rounded-full h-2">
              <div 
                className="bg-error-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${testRequirementCoverage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>



      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-foundry-100 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              to={action.href}
              className="group block"
            >
              <div className="card-hover p-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
                    <action.icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-medium text-foundry-100 group-hover:text-accent-400 transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-foundry-400">{action.description}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
            <Activity size={20} className="mr-2" />
            Traceability Gaps
          </h2>
          <div className="space-y-3">
            {project.requirements
              .filter(req => !project.testCases.some(t => t.requirements.includes(req.id)))
              .slice(0, 5)
              .map((req) => (
                <div key={req.id} className="flex items-center space-x-3 p-3 bg-foundry-800 rounded-md">
                  <div className="w-2 h-2 rounded-full bg-error-500"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foundry-100">{req.title}</p>
                    <p className="text-xs text-foundry-400">No test coverage</p>
                  </div>
                  <div className="text-xs text-foundry-400">{req.status}</div>
                </div>
              ))}
            {project.requirements
              .filter(req => !project.testCases.some(t => t.requirements.includes(req.id)))
              .length === 0 && (
                <div className="text-center py-4 text-foundry-400">
                  <p className="text-sm">All requirements have test coverage</p>
                </div>
              )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
            <Users size={20} className="mr-2" />
            Traceability Summary
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <p className="text-sm font-medium text-foundry-100">Total Requirements</p>
                <p className="text-xs text-foundry-400">{totalRequirements} requirements</p>
              </div>
              <div className="text-sm text-foundry-100">{totalRequirements}</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <p className="text-sm font-medium text-foundry-100">Total Components</p>
                <p className="text-xs text-foundry-400">{totalComponents} components</p>
              </div>
              <div className="text-sm text-foundry-100">{totalComponents}</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <p className="text-sm font-medium text-foundry-100">Total Test Cases</p>
                <p className="text-xs text-foundry-400">{totalTests} test cases</p>
              </div>
              <div className="text-sm text-foundry-100">{totalTests}</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <p className="text-sm font-medium text-foundry-100">Overall Coverage</p>
                <p className="text-xs text-foundry-400">Average traceability</p>
              </div>
              <div className="text-sm text-foundry-100">
                {Math.round((requirementTestCoverage + requirementComponentCoverage + componentTestCoverage + testRequirementCoverage) / 4)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* IsaacSim Data Monitor */}
      <div className="card">
        <h2 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <BarChart3 size={20} className="mr-2" />
          Real-Time Data Monitoring
        </h2>
        <DataMonitor />
      </div>

      {/* WebSocket Test */}
      <div className="card">
        <h2 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <Wifi size={20} className="mr-2" />
          WebSocket Connection Test
        </h2>
        <WebSocketTest />
      </div>
    </div>
  )
} 