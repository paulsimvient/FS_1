import { useEffect } from 'react'
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext'
import { mockProject } from '../data/mockData'
import VModelDiagram from '../components/VModel/VModelDiagram'
import StageContextPanel from '../components/VModel/StageContextPanel'
import { Requirement, Component, TestCase } from '../types/mbse'

export default function VModelView() {
  const { state, dispatch } = useDigitalTestbed()

  useEffect(() => {
    if (!state.currentProject) {
      dispatch({ type: 'SET_PROJECT', payload: mockProject })
    }
  }, [state.currentProject, dispatch])

  const handleStageClick = (stage: any) => {
    dispatch({ type: 'SET_SELECTED_STAGE', payload: stage })
  }

  const handleRequirementClick = (requirement: Requirement) => {
    dispatch({ type: 'SET_SELECTED_REQUIREMENT', payload: requirement })
  }

  const handleComponentClick = (component: Component) => {
    dispatch({ type: 'SET_SELECTED_COMPONENT', payload: component })
  }

  const handleTestCaseClick = (testCase: TestCase) => {
    dispatch({ type: 'SET_SELECTED_TEST', payload: testCase })
  }

  if (!state.currentProject) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foundry-400">Loading project...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">V-Model Pipeline</h1>
          <p className="text-foundry-400 mt-1">
            Interactive V-Model diagram showing system development phases
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-foundry-400">
            Project: {state.currentProject.name}
          </div>
          <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* V-Model Diagram */}
        <div className="lg:col-span-2">
          <div className="card">
            <VModelDiagram
              stages={state.currentProject.vModelStages}
              selectedStage={state.selectedStage}
              onStageClick={handleStageClick}
              className="w-full"
            />
          </div>
        </div>

        {/* Context Panel */}
        <div className="lg:col-span-1">
          <StageContextPanel
            stage={state.selectedStage}
            requirements={state.currentProject.requirements}
            components={state.currentProject.components}
            testCases={state.currentProject.testCases}
            onRequirementClick={handleRequirementClick}
            onComponentClick={handleComponentClick}
            onTestCaseClick={handleTestCaseClick}
          />
        </div>
      </div>

      {/* Project Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Total Stages</p>
              <p className="text-2xl font-bold text-foundry-100">
                {state.currentProject.vModelStages.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-accent-600/20 rounded-lg flex items-center justify-center">
              <span className="text-accent-400 text-xl">📊</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Requirements</p>
              <p className="text-2xl font-bold text-foundry-100">
                {state.currentProject.requirements.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-success-600/20 rounded-lg flex items-center justify-center">
              <span className="text-success-400 text-xl">📋</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Components</p>
              <p className="text-2xl font-bold text-foundry-100">
                {state.currentProject.components.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-warning-600/20 rounded-lg flex items-center justify-center">
              <span className="text-warning-400 text-xl">🔧</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foundry-400">Test Cases</p>
              <p className="text-2xl font-bold text-foundry-100">
                {state.currentProject.testCases.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-error-600/20 rounded-lg flex items-center justify-center">
              <span className="text-error-400 text-xl">🧪</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 