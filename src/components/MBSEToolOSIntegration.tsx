import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Users, 
  Shield, 
  GitBranch,
  Zap,
  Database,
  Network,
  Settings,
  RefreshCw,
  Download,
  Upload,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  MBSEToolOS, 
  MBSEToolCapabilities, 
  MBSEToolIntegration, 
  MBSECollaboration,
  MBSEToolCompliance,
  MBSEToolValidation,
  ComplianceStandard
} from '../types/mbse';

interface MBSEToolOSIntegrationProps {
  tool: MBSEToolOS;
  onToolUpdate: (tool: MBSEToolOS) => void;
  onValidationRequest: (toolId: string) => void;
  onComplianceCheck: (toolId: string, standard: ComplianceStandard) => void;
}

export default function MBSEToolOSIntegration({ 
  tool, 
  onToolUpdate, 
  onValidationRequest, 
  onComplianceCheck 
}: MBSEToolOSIntegrationProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'capabilities' | 'integration' | 'collaboration' | 'compliance' | 'validation'>('overview');
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'error' | 'connecting'>('disconnected');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    // Simulate connection status
    const checkConnection = async () => {
      setConnectionStatus('connecting');
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsConnected(true);
        setConnectionStatus('connected');
      } catch (error) {
        setConnectionStatus('error');
        setIsConnected(false);
      }
    };
    checkConnection();
  }, [tool.id]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'connecting': return <Clock className="w-4 h-4 text-yellow-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foundry-100">Tool Status</h3>
          <div className="flex items-center space-x-2">
            {getStatusIcon(connectionStatus)}
            <span className={`text-sm ${
              connectionStatus === 'connected' ? 'text-green-400' :
              connectionStatus === 'error' ? 'text-red-400' :
              connectionStatus === 'connecting' ? 'text-yellow-400' :
              'text-gray-400'
            }`}>
              {connectionStatus.charAt(0).toUpperCase() + connectionStatus.slice(1)}
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.capabilities.diagramTypes.length}</div>
            <div className="text-sm text-foundry-400">Diagram Types</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.compliance.standards.length}</div>
            <div className="text-sm text-foundry-400">Standards</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.collaboration.teamWorkspaces ? 'Yes' : 'No'}</div>
            <div className="text-sm text-foundry-400">Team Workspaces</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.integration.versionControl ? 'Yes' : 'No'}</div>
            <div className="text-sm text-foundry-400">Version Control</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
          <h4 className="text-md font-semibold text-foundry-100 mb-3 flex items-center">
            <Zap className="w-4 h-4 mr-2" />
            Key Capabilities
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">SysML Support</span>
              <span className="text-sm text-foundry-100">{tool.capabilities.sysmlSupport}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Model Simulation</span>
              <span className="text-sm text-foundry-100">{tool.capabilities.modelSimulation ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Code Generation</span>
              <span className="text-sm text-foundry-100">{tool.capabilities.codeGeneration ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">API Support</span>
              <span className="text-sm text-foundry-100">{tool.capabilities.apiSupport}</span>
            </div>
          </div>
        </div>

        <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
          <h4 className="text-md font-semibold text-foundry-100 mb-3 flex items-center">
            <Shield className="w-4 h-4 mr-2" />
            Compliance & Security
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Automated Checking</span>
              <span className="text-sm text-foundry-100">{tool.compliance.automatedChecking ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Audit Logging</span>
              <span className="text-sm text-foundry-100">{tool.compliance.auditLogging ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Role-Based Access</span>
              <span className="text-sm text-foundry-100">{tool.collaboration.roleBasedAccess ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Certification Support</span>
              <span className="text-sm text-foundry-100">{tool.compliance.certificationSupport ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCapabilities = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">Tool Capabilities</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">SysML Support</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Version</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.sysmlSupport}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Diagram Types</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.diagramTypes.join(', ')}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Advanced Features</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Model Simulation</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.modelSimulation ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Code Generation</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.codeGeneration ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Requirements Management</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.requirementsManagement ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Test Case Management</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.testCaseManagement ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderIntegration = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">Integration Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3 flex items-center">
              <GitBranch className="w-4 h-4 mr-2" />
              Version Control
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Version Control</span>
                <span className="text-sm text-foundry-100">{tool.integration.versionControl ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Concurrent Editing</span>
                <span className="text-sm text-foundry-100">{tool.integration.concurrentEditing ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Conflict Resolution</span>
                <span className="text-sm text-foundry-100">{tool.integration.conflictResolution ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3 flex items-center">
              <Database className="w-4 h-4 mr-2" />
              Data Management
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Audit Trail</span>
                <span className="text-sm text-foundry-100">{tool.integration.auditTrail ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Data Transformation</span>
                <span className="text-sm text-foundry-100">{tool.integration.dataTransformation ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Workflow Automation</span>
                <span className="text-sm text-foundry-100">{tool.integration.workflowAutomation ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCollaboration = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <Users className="w-4 h-4 mr-2" />
          Collaboration Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Real-Time Features</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Real-Time Editing</span>
                <span className="text-sm text-foundry-100">{tool.collaboration.realTimeEditing ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Conflict Detection</span>
                <span className="text-sm text-foundry-100">{tool.collaboration.conflictDetection ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Change Notifications</span>
                <span className="text-sm text-foundry-100">{tool.collaboration.changeNotifications ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Team Management</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Role-Based Access</span>
                <span className="text-sm text-foundry-100">{tool.collaboration.roleBasedAccess ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Review Workflows</span>
                <span className="text-sm text-foundry-100">{tool.collaboration.reviewWorkflows ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Team Workspaces</span>
                <span className="text-sm text-foundry-100">{tool.collaboration.teamWorkspaces ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCompliance = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <Shield className="w-4 h-4 mr-2" />
          Compliance & Standards
        </h3>
        <div className="space-y-4">
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Supported Standards</h4>
            <div className="flex flex-wrap gap-2">
              {tool.compliance.standards.map((standard) => (
                <span
                  key={standard}
                  className="px-3 py-1 bg-accent-600 text-white rounded-full text-sm"
                >
                  {standard}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-semibold text-foundry-100 mb-3">Compliance Features</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Automated Checking</span>
                  <span className="text-sm text-foundry-100">{tool.compliance.automatedChecking ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Report Generation</span>
                  <span className="text-sm text-foundry-100">{tool.compliance.reportGeneration ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Audit Logging</span>
                  <span className="text-sm text-foundry-100">{tool.compliance.auditLogging ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Certification Support</span>
                  <span className="text-sm text-foundry-100">{tool.compliance.certificationSupport ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-md font-semibold text-foundry-100 mb-3">Actions</h4>
              <div className="space-y-2">
                <button
                  onClick={() => onComplianceCheck(tool.id, tool.compliance.standards[0])}
                  className="w-full px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 text-sm"
                >
                  Run Compliance Check
                </button>
                <button
                  className="w-full px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm"
                >
                  Generate Report
                </button>
                <button
                  className="w-full px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm"
                >
                  Export Audit Log
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderValidation = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <CheckCircle className="w-4 h-4 mr-2" />
          Model Validation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Validation Features</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Semantic Validation</span>
                <span className="text-sm text-foundry-100">{tool.validation.semanticValidation ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Consistency Checking</span>
                <span className="text-sm text-foundry-100">{tool.validation.consistencyChecking ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Constraint Verification</span>
                <span className="text-sm text-foundry-100">{tool.validation.constraintVerification ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Model Simulation</span>
                <span className="text-sm text-foundry-100">{tool.validation.modelSimulation ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Analysis Features</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Impact Analysis</span>
                <span className="text-sm text-foundry-100">{tool.validation.impactAnalysis ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Coverage Analysis</span>
                <span className="text-sm text-foundry-100">{tool.validation.coverageAnalysis ? 'Yes' : 'No'}</span>
              </div>
            </div>
            <div className="mt-4">
              <button
                onClick={() => onValidationRequest(tool.id)}
                className="w-full px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 text-sm"
              >
                Run Validation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'capabilities': return renderCapabilities();
      case 'integration': return renderIntegration();
      case 'collaboration': return renderCollaboration();
      case 'compliance': return renderCompliance();
      case 'validation': return renderValidation();
      default: return renderOverview();
    }
  };

  return (
    <div className="bg-foundry-900 border border-foundry-700 rounded-lg">
      {/* Header */}
      <div className="p-6 border-b border-foundry-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-foundry-100">{tool.name}</h2>
            <p className="text-foundry-400">Version {tool.version}</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title={showAdvanced ? "Hide Advanced" : "Show Advanced"}
            >
              {showAdvanced ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <button
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1">
          {[
            { id: 'overview', label: 'Overview', icon: <Database className="w-4 h-4" /> },
            { id: 'capabilities', label: 'Capabilities', icon: <Zap className="w-4 h-4" /> },
            { id: 'integration', label: 'Integration', icon: <Network className="w-4 h-4" /> },
            { id: 'collaboration', label: 'Collaboration', icon: <Users className="w-4 h-4" /> },
            { id: 'compliance', label: 'Compliance', icon: <Shield className="w-4 h-4" /> },
            { id: 'validation', label: 'Validation', icon: <CheckCircle className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-accent-600 text-white'
                  : 'bg-foundry-700 text-foundry-400 hover:bg-foundry-600 hover:text-foundry-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {renderTabContent()}
      </div>
    </div>
  );
} 