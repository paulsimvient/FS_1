import React from 'react'
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext'
import { mockProject } from '../data/mockData'
import ProgressCharts from '../components/Charts/ProgressCharts'
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Activity,
  Target,
  Shield,
  Zap,
  Users
} from 'lucide-react'

export default function AnalyticsView() {
  const { state, dispatch } = useDigitalTestbed()

  React.useEffect(() => {
    if (!state.currentProject) {
      dispatch({ type: 'SET_PROJECT', payload: mockProject })
    }
  }, [state.currentProject, dispatch])

  if (!state.currentProject) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foundry-400">Loading project data...</div>
      </div>
    )
  }

  const project = state.currentProject

  // Calculate key metrics
  const totalRequirements = project.requirements.length
  const approvedRequirements = project.requirements.filter(r => r.status === 'approved').length
  const totalComponents = project.components.length
  const deployedComponents = project.components.filter(c => c.status === 'deployed').length
  const totalTests = project.testCases.length
  const passedTests = project.testCases.filter(t => t.status === 'verified' || t.status === 'validated').length
  const overallProgress = Math.round(
    project.vModelStages.reduce((acc, stage) => acc + stage.progress, 0) / project.vModelStages.length
  )

  const metrics = [
    {
      title: 'Overall Progress',
      value: `${overallProgress}%`,
      description: 'V-Model completion',
      icon: TrendingUp,
      color: 'bg-accent-600/20 text-accent-400'
    },
    {
      title: 'Requirements',
      value: `${approvedRequirements}/${totalRequirements}`,
      description: 'Approved requirements',
      icon: Target,
      color: 'bg-success-600/20 text-success-400'
    },
    {
      title: 'Components',
      value: `${deployedComponents}/${totalComponents}`,
      description: 'Deployed components',
      icon: Shield,
      color: 'bg-warning-600/20 text-warning-400'
    },
    {
      title: 'Test Cases',
      value: `${passedTests}/${totalTests}`,
      description: 'Passed tests',
      icon: Zap,
      color: 'bg-error-600/20 text-error-400'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Digital Thread Analytics Dashboard</h1>
          <p className="text-foundry-400 mt-1">
            Comprehensive progress and status analysis for the Digital Thread project
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-foundry-400">
          <Activity size={16} />
          <span>Real-time data</span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <div key={metric.title} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foundry-400">{metric.title}</p>
                <p className="text-2xl font-bold text-foundry-100">{metric.value}</p>
                <p className="text-xs text-foundry-400">{metric.description}</p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${metric.color}`}>
                <metric.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <BarChart3 size={24} className="text-accent-400" />
          <h2 className="text-xl font-semibold text-foundry-100">Progress & Status Analytics</h2>
        </div>
        <ProgressCharts project={project} />
      </div>

      {/* Summary Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
            <TrendingUp size={20} className="mr-2 text-accent-400" />
            Key Insights
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <p className="text-sm font-medium text-foundry-100">V-Model Progress</p>
                <p className="text-xs text-foundry-400">Decomposition phase: 89% complete</p>
              </div>
              <div className="text-sm text-accent-400">89%</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <p className="text-sm font-medium text-foundry-100">Integration Phase</p>
                <p className="text-xs text-foundry-400">Testing and validation: 35% complete</p>
              </div>
              <div className="text-sm text-warning-400">35%</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-foundry-800 rounded-md">
              <div>
                <p className="text-sm font-medium text-foundry-100">Traceability Coverage</p>
                <p className="text-xs text-foundry-400">Requirements to tests: 80% covered</p>
              </div>
              <div className="text-sm text-success-400">80%</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
            <Users size={20} className="mr-2 text-accent-400" />
            Stakeholder Summary
          </h3>
          <div className="space-y-3">
            {project.stakeholders.map((stakeholder, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-foundry-800 rounded-md">
                <div className="w-4 h-4 bg-accent-600 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-white">
                    {stakeholder.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-foundry-100">{stakeholder}</p>
                  <p className="text-xs text-foundry-400">Active stakeholder</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Quality Indicators */}
      <div className="card">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">Data Quality & Completeness</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-foundry-800 rounded-lg">
            <div className="text-2xl font-bold text-success-400">95%</div>
            <div className="text-sm text-foundry-400">Requirements Complete</div>
          </div>
          <div className="text-center p-4 bg-foundry-800 rounded-lg">
            <div className="text-2xl font-bold text-warning-400">78%</div>
            <div className="text-sm text-foundry-400">Components Modeled</div>
          </div>
          <div className="text-center p-4 bg-foundry-800 rounded-lg">
            <div className="text-2xl font-bold text-accent-400">82%</div>
            <div className="text-sm text-foundry-400">Tests Executed</div>
          </div>
        </div>
      </div>
    </div>
  )
} 