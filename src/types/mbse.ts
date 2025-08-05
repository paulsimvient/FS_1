export interface VModelStage {
  id: string
  name: string
  description: string
  phase: 'decomposition' | 'integration'
  position: {
    x: number
    y: number
  }
  status: 'not-started' | 'in-progress' | 'completed' | 'blocked'
  progress: number // 0-100
  requirements: string[]
  artifacts: Artifact[]
  dependencies: string[]
  color: string
}

export interface Requirement {
  id: string
  title: string
  description: string
  type: 'functional' | 'non-functional' | 'interface' | 'constraint'
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'draft' | 'review' | 'approved' | 'implemented' | 'verified' | 'under-review'
  source: string
  owner: string
  created: string
  modified: string
  traceability: {
    parent: string[]
    children: string[]
    components: string[]
    tests: string[]
  }
  tags: string[]
}

export interface Artifact {
  id: string
  name: string
  type: 'sysml' | 'usd' | 'document' | 'test' | 'code' | 'diagram' | '3d-model'
  url: string
  description: string
  created: string
  modified: string
  size: number
  format: string
  metadata: Record<string, any>
}

export interface Component {
  id: string
  name: string
  type: string
  description: string
  status: 'design' | 'development' | 'testing' | 'deployed'
  requirements: string[]
  artifacts: string[]
  parent?: string | null
  children: string[]
}

export interface TestCase {
  id: string
  name: string
  description: string
  type: 'unit' | 'integration' | 'system' | 'acceptance' | 'operational'
  status: 'draft' | 'ready' | 'running' | 'passed' | 'failed' | 'blocked' | 'verified' | 'partial-verification' | 'validated'
  requirements: string[]
  components: string[]
  artifacts: string[]
  results?: TestResult[]
}

export interface TestResult {
  id: string
  testCaseId: string
  status: 'passed' | 'failed' | 'blocked' | 'passed-with-degradation'
  timestamp: string
  duration: number
  details: string
  artifacts: string[]
}

export interface TraceabilityMatrix {
  requirementId: string
  components: string[]
  tests: string[]
  coverage: number
  status: 'complete' | 'partial' | 'missing'
}

export interface Project {
  id: string
  name: string
  description: string
  status: 'planning' | 'active' | 'completed' | 'archived'
  startDate: string
  endDate?: string
  stakeholders: string[]
  requirements: Requirement[]
  components: Component[]
  testCases: TestCase[]
  vModelStages: VModelStage[]
}

// New interfaces for MBSE Test Case Management
export type MBSE_Tool = 'cameo' | 'capella' | 'rhapsody' | 'enterprise-architect' | 'unknown'
export type Simulation_Tool = 'omniverse' | 'ansys' | 'simcenter' | 'matlab' | 'custom'
export type Test_Type = 'thermal-load' | 'impact' | 'power-draw' | 'structural' | 'electromagnetic' | 'environmental' | 'performance' | 'reliability'

export interface SysMLElement {
  id: string
  name: string
  type: 'block' | 'requirement' | 'interface' | 'port' | 'connector'
  diagramType: 'bdd' | 'ibd' | 'req' | 'act' | 'seq'
  tool: MBSE_Tool
  url: string
  parentId?: string
  children: string[]
  properties: Record<string, any>
}

export interface SysMLDiagram {
  id: string
  name: string
  type: 'bdd' | 'ibd' | 'req' | 'act' | 'seq'
  tool: MBSE_Tool
  url: string
  elements: SysMLElement[]
  description: string
  lastModified: string
}

export interface MBSE_TestCase extends TestCase {
  sysmlElementId: string
  mbseTool: MBSE_Tool
  simulationTool: Simulation_Tool
  testType: Test_Type
  parameters: Record<string, any>
  usdFileUrl: string
  runHistory: MBSE_TestRun[]
  traceability: {
    requirementId: string
    componentId: string
    sysmlElementId: string
    diagramId: string
  }
}

export interface MBSE_TestRun extends TestResult {
  mbseTool: MBSE_Tool
  simulationTool: Simulation_Tool
  parameters: Record<string, any>
  sysmlElementId: string
  modelVersion: string
  modelChanged: boolean
  metrics: {
    maxTemp?: number
    maxLoad?: number
    powerConsumption?: number
    responseTime?: number
    [key: string]: any
  }
}

export interface TestCaseFilter {
  status?: string[]
  type?: string[]
  mbseTool?: MBSE_Tool[]
  testType?: Test_Type[]
  component?: string[]
}

export interface TestCaseManagementState {
  selectedTestCase: MBSE_TestCase | null
  selectedDiagram: SysMLDiagram | null
  filters: TestCaseFilter
  viewMode: 'table' | 'cards'
  showCreateWizard: boolean
  showResultsPanel: boolean
} 

// Enhanced MBSE OS Tool Integration
export interface MBSEToolOS {
  id: string;
  name: string;
  version: string;
  capabilities: MBSEToolCapabilities;
  integration: MBSEToolIntegration;
  collaboration: MBSECollaboration;
  compliance: MBSEToolCompliance;
  validation: MBSEToolValidation;
}

export interface MBSEToolCapabilities {
  sysmlSupport: 'v1.6' | 'v2.0' | 'both';
  diagramTypes: SysMLDiagramType[];
  modelSimulation: boolean;
  codeGeneration: boolean;
  requirementsManagement: boolean;
  testCaseManagement: boolean;
  versionControl: boolean;
  apiSupport: 'oslc' | 'rest' | 'graphql' | 'multiple';
}

export interface MBSEToolIntegration {
  versionControl: boolean;
  concurrentEditing: boolean;
  conflictResolution: boolean;
  auditTrail: boolean;
  complianceReporting: boolean;
  dataTransformation: boolean;
  workflowAutomation: boolean;
  pluginArchitecture: boolean;
}

export interface MBSECollaboration {
  realTimeEditing: boolean;
  conflictDetection: boolean;
  roleBasedAccess: boolean;
  changeNotifications: boolean;
  reviewWorkflows: boolean;
  teamWorkspaces: boolean;
  commentingSystem: boolean;
}

export interface MBSEToolCompliance {
  standards: ComplianceStandard[];
  automatedChecking: boolean;
  reportGeneration: boolean;
  auditLogging: boolean;
  certificationSupport: boolean;
}

export interface MBSEToolValidation {
  semanticValidation: boolean;
  consistencyChecking: boolean;
  constraintVerification: boolean;
  modelSimulation: boolean;
  impactAnalysis: boolean;
  coverageAnalysis: boolean;
}

export type ComplianceStandard = 
  | 'DO-178C' 
  | 'ISO-26262' 
  | 'IEC-61508' 
  | 'MIL-STD-882' 
  | 'ARP-4754A' 
  | 'DO-254' 
  | 'IEC-62304' 
  | 'custom';

export type SysMLDiagramType = 
  | 'bdd' | 'ibd' | 'req' | 'act' | 'seq' 
  | 'stm' | 'pkg' | 'par' | 'uc' | 'sd';

// Enhanced Traceability
export interface MBSETraceability {
  bidirectional: boolean;
  requirementsToDesign: boolean;
  designToImplementation: boolean;
  implementationToTest: boolean;
  testToRequirements: boolean;
  impactAnalysis: boolean;
  coverageMetrics: boolean;
  changePropagation: boolean;
}

// Enhanced Test Case Management
export interface MBSETestCaseEnhanced extends Omit<MBSE_TestCase, 'traceability'> {
  traceability: MBSETraceability & {
    requirementId: string;
    componentId: string;
    sysmlElementId: string;
    diagramId: string;
  };
  compliance: {
    standard: ComplianceStandard;
    requirements: string[];
    verificationMethods: string[];
    status: 'pending' | 'in-progress' | 'passed' | 'failed' | 'blocked';
  };
  validation: {
    modelConsistency: boolean;
    constraintSatisfaction: boolean;
    coverageAchievement: boolean;
    impactAssessment: boolean;
  };
  collaboration: {
    reviewers: string[];
    comments: TestCaseComment[];
    approvalStatus: 'draft' | 'review' | 'approved' | 'rejected';
  };
}

export interface TestCaseComment {
  id: string;
  author: string;
  timestamp: string;
  content: string;
  type: 'comment' | 'suggestion' | 'issue' | 'approval';
  resolved: boolean;
} 