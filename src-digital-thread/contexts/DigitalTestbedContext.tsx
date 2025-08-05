import React, { createContext, useContext, useReducer, ReactNode } from 'react'
import { Project, VModelStage, Requirement, Component, TestCase } from '../types/mbse'

interface DigitalTestbedState {
  currentProject: Project | null
  selectedStage: VModelStage | null
  selectedRequirement: Requirement | null
  selectedComponent: Component | null
  selectedTest: TestCase | null
  loading: boolean
  error: string | null
}

type DigitalTestbedAction =
  | { type: 'SET_PROJECT'; payload: Project }
  | { type: 'SET_SELECTED_STAGE'; payload: VModelStage | null }
  | { type: 'SET_SELECTED_REQUIREMENT'; payload: Requirement | null }
  | { type: 'SET_SELECTED_COMPONENT'; payload: Component | null }
  | { type: 'SET_SELECTED_TEST'; payload: TestCase | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'UPDATE_STAGE_STATUS'; payload: { stageId: string; status: VModelStage['status']; progress: number } }
  | { type: 'UPDATE_REQUIREMENT_STATUS'; payload: { requirementId: string; status: Requirement['status'] } }

const initialState: DigitalTestbedState = {
  currentProject: null,
  selectedStage: null,
  selectedRequirement: null,
  selectedComponent: null,
  selectedTest: null,
  loading: false,
  error: null,
}

function digitalTestbedReducer(state: DigitalTestbedState, action: DigitalTestbedAction): DigitalTestbedState {
  switch (action.type) {
    case 'SET_PROJECT':
      return { ...state, currentProject: action.payload }
    case 'SET_SELECTED_STAGE':
      return { ...state, selectedStage: action.payload }
    case 'SET_SELECTED_REQUIREMENT':
      return { ...state, selectedRequirement: action.payload }
    case 'SET_SELECTED_COMPONENT':
      return { ...state, selectedComponent: action.payload }
    case 'SET_SELECTED_TEST':
      return { ...state, selectedTest: action.payload }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    case 'UPDATE_STAGE_STATUS':
      if (!state.currentProject) return state
      return {
        ...state,
        currentProject: {
          ...state.currentProject,
          vModelStages: state.currentProject.vModelStages.map(stage =>
            stage.id === action.payload.stageId
              ? { ...stage, status: action.payload.status, progress: action.payload.progress }
              : stage
          ),
        },
      }
    case 'UPDATE_REQUIREMENT_STATUS':
      if (!state.currentProject) return state
      return {
        ...state,
        currentProject: {
          ...state.currentProject,
          requirements: state.currentProject.requirements.map(req =>
            req.id === action.payload.requirementId
              ? { ...req, status: action.payload.status }
              : req
          ),
        },
      }
    default:
      return state
  }
}

interface DigitalTestbedContextType {
  state: DigitalTestbedState
  dispatch: React.Dispatch<DigitalTestbedAction>
}

const DigitalTestbedContext = createContext<DigitalTestbedContextType | undefined>(undefined)

export function useDigitalTestbed() {
  const context = useContext(DigitalTestbedContext)
  if (context === undefined) {
    throw new Error('useDigitalTestbed must be used within a DigitalTestbedProvider')
  }
  return context
}

interface DigitalTestbedProviderProps {
  children: ReactNode
}

export function DigitalTestbedProvider({ children }: DigitalTestbedProviderProps) {
  const [state, dispatch] = useReducer(digitalTestbedReducer, initialState)

  return (
    <DigitalTestbedContext.Provider value={{ state, dispatch }}>
      {children}
    </DigitalTestbedContext.Provider>
  )
} 