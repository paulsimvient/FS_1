import React, { useState, useEffect } from 'react';
import { 
  Github, 
  Globe, 
  Download, 
  Users, 
  Code, 
  BookOpen,
  CheckCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
  Settings,
  RefreshCw,
  Star,
  GitBranch,
  Shield
} from 'lucide-react';

interface OpenSourceMBSETool {
  name: string;
  type: 'capella' | 'papyrus' | 'openmbee' | 'gemoc' | 'modelio';
  version: string;
  description: string;
  website: string;
  github?: string;
  documentation: string;
  license: string;
  communitySupport: boolean;
  capabilities: {
    sysmlSupport: string;
    diagramTypes: string[];
    exportFormats: string[];
    apiSupport: string[];
    collaboration: boolean;
    simulation: boolean;
    requirements: boolean;
  };
  installation: {
    method: 'download' | 'docker' | 'package-manager';
    instructions: string;
    requirements: string[];
  };
  integration: {
    apiType: 'rest' | 'oslc' | 'xmi' | 'custom';
    endpoints: string[];
    authentication: string;
    rateLimit?: string;
  };
}

interface OpenSourceMBSEToolIntegrationProps {
  tool: OpenSourceMBSETool;
  onToolInstall: (tool: OpenSourceMBSETool) => void;
  onToolConfigure: (tool: OpenSourceMBSETool) => void;
  onCommunitySupport: (tool: OpenSourceMBSETool) => void;
}

const openSourceTools: OpenSourceMBSETool[] = [
  {
    name: 'Capella',
    type: 'capella',
    version: '6.0.0',
    description: 'Open source MBSE tool implementing the Arcadia methodology with full SysML support',
    website: 'https://www.eclipse.org/capella/',
    github: 'https://github.com/eclipse/capella',
    documentation: 'https://www.eclipse.org/capella/documentation.html',
    license: 'Apache 2.0',
    communitySupport: true,
    capabilities: {
      sysmlSupport: 'v1.6',
      diagramTypes: ['OA', 'SA', 'LA', 'PA', 'EPBS'],
      exportFormats: ['XMI', 'CSV', 'HTML', 'PDF'],
      apiSupport: ['Eclipse EMF', 'REST'],
      collaboration: true,
      simulation: false,
      requirements: true
    },
    installation: {
      method: 'download',
      instructions: 'Download from Eclipse marketplace or direct download from website',
      requirements: ['Java 11+', 'Eclipse 2022-12+', '4GB RAM minimum']
    },
    integration: {
      apiType: 'xmi',
      endpoints: ['/api/models', '/api/diagrams', '/api/requirements'],
      authentication: 'Basic Auth'
    }
  },
  {
    name: 'Papyrus',
    type: 'papyrus',
    version: '7.0.0',
    description: 'Eclipse-based UML/SysML modeling tool with extensive customization capabilities',
    website: 'https://www.eclipse.org/papyrus/',
    github: 'https://github.com/eclipse/papyrus',
    documentation: 'https://www.eclipse.org/papyrus/documentation.html',
    license: 'EPL 2.0',
    communitySupport: true,
    capabilities: {
      sysmlSupport: 'v1.6',
      diagramTypes: ['bdd', 'ibd', 'req', 'act', 'seq', 'stm', 'pkg', 'par'],
      exportFormats: ['XMI', 'PNG', 'SVG', 'PDF'],
      apiSupport: ['Eclipse EMF', 'REST', 'OSLC'],
      collaboration: false,
      simulation: false,
      requirements: true
    },
    installation: {
      method: 'download',
      instructions: 'Install via Eclipse marketplace or download standalone version',
      requirements: ['Java 11+', 'Eclipse 2022-12+', '2GB RAM minimum']
    },
    integration: {
      apiType: 'xmi',
      endpoints: ['/api/models', '/api/diagrams'],
      authentication: 'None (file-based)'
    }
  },
  {
    name: 'OpenMBEE',
    type: 'openmbee',
    version: '3.0.0',
    description: 'NASA/JPL open source model federation and collaboration platform',
    website: 'https://openmbee.org/',
    github: 'https://github.com/OpenMBEE',
    documentation: 'https://openmbee.org/documentation',
    license: 'Apache 2.0',
    communitySupport: true,
    capabilities: {
      sysmlSupport: 'v1.6',
      diagramTypes: ['bdd', 'ibd', 'req', 'act'],
      exportFormats: ['XMI', 'JSON', 'HTML'],
      apiSupport: ['REST', 'OSLC', 'GraphQL'],
      collaboration: true,
      simulation: false,
      requirements: true
    },
    installation: {
      method: 'docker',
      instructions: 'Deploy using Docker Compose with provided configuration',
      requirements: ['Docker', 'Docker Compose', '4GB RAM minimum']
    },
    integration: {
      apiType: 'rest',
      endpoints: ['/api/v1/models', '/api/v1/elements', '/api/v1/views'],
      authentication: 'JWT',
      rateLimit: '1000 requests/hour'
    }
  },
  {
    name: 'GEMOC Studio',
    type: 'gemoc',
    version: '3.5.0',
    description: 'Executable modeling framework with simulation and debugging capabilities',
    website: 'https://gemoc.org/',
    github: 'https://github.com/eclipse/gemoc-studio',
    documentation: 'https://gemoc.org/documentation',
    license: 'EPL 2.0',
    communitySupport: true,
    capabilities: {
      sysmlSupport: 'v1.6',
      diagramTypes: ['bdd', 'ibd', 'act', 'seq'],
      exportFormats: ['XMI', 'PNG', 'SVG'],
      apiSupport: ['Eclipse EMF', 'REST'],
      collaboration: false,
      simulation: true,
      requirements: false
    },
    installation: {
      method: 'download',
      instructions: 'Download Eclipse-based distribution with GEMOC plugins',
      requirements: ['Java 11+', 'Eclipse 2022-12+', '4GB RAM minimum']
    },
    integration: {
      apiType: 'custom',
      endpoints: ['/api/simulation', '/api/debugging'],
      authentication: 'None (local)'
    }
  },
  {
    name: 'Modelio',
    type: 'modelio',
    version: '5.2.0',
    description: 'Multi-standard modeling tool supporting BPMN, UML, and SysML',
    website: 'https://www.modelio.org/',
    documentation: 'https://www.modelio.org/documentation',
    license: 'GPL v3',
    communitySupport: true,
    capabilities: {
      sysmlSupport: 'v1.6',
      diagramTypes: ['bdd', 'ibd', 'req', 'act', 'seq'],
      exportFormats: ['XMI', 'PNG', 'SVG', 'PDF'],
      apiSupport: ['REST', 'Java API'],
      collaboration: true,
      simulation: false,
      requirements: true
    },
    installation: {
      method: 'download',
      instructions: 'Download standalone application or Eclipse plugin',
      requirements: ['Java 11+', '2GB RAM minimum']
    },
    integration: {
      apiType: 'rest',
      endpoints: ['/api/models', '/api/diagrams', '/api/requirements'],
      authentication: 'Basic Auth'
    }
  }
];

export default function OpenSourceMBSEToolIntegration({ 
  tool, 
  onToolInstall, 
  onToolConfigure, 
  onCommunitySupport 
}: OpenSourceMBSEToolIntegrationProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'installation' | 'integration' | 'community' | 'capabilities'>('overview');
  const [installationStatus, setInstallationStatus] = useState<'not-installed' | 'installing' | 'installed' | 'error'>('not-installed');
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');

  useEffect(() => {
    // Simulate installation status check
    const checkInstallation = async () => {
      try {
        // Simulate API call to check if tool is installed
        await new Promise(resolve => setTimeout(resolve, 1000));
        setInstallationStatus('installed');
      } catch (error) {
        setInstallationStatus('not-installed');
      }
    };
    checkInstallation();
  }, [tool.name]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'installed':
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'installing':
      case 'connecting': return <Clock className="w-4 h-4 text-yellow-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foundry-100">{tool.name}</h3>
            <p className="text-foundry-400 text-sm">Version {tool.version}</p>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon(installationStatus)}
            <span className={`text-sm ${
              installationStatus === 'installed' ? 'text-green-400' :
              installationStatus === 'error' ? 'text-red-400' :
              installationStatus === 'installing' ? 'text-yellow-400' :
              'text-gray-400'
            }`}>
              {installationStatus.replace('-', ' ').charAt(0).toUpperCase() + installationStatus.slice(1).replace('-', ' ')}
            </span>
          </div>
        </div>
        
        <p className="text-foundry-300 mb-4">{tool.description}</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.capabilities.diagramTypes.length}</div>
            <div className="text-sm text-foundry-400">Diagram Types</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.capabilities.exportFormats.length}</div>
            <div className="text-sm text-foundry-400">Export Formats</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.capabilities.apiSupport.length}</div>
            <div className="text-sm text-foundry-400">API Support</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foundry-100">{tool.license}</div>
            <div className="text-sm text-foundry-400">License</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
          <h4 className="text-md font-semibold text-foundry-100 mb-3 flex items-center">
            <Globe className="w-4 h-4 mr-2" />
            Quick Links
          </h4>
          <div className="space-y-2">
            <a 
              href={tool.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center text-accent-400 hover:text-accent-300 text-sm"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Official Website
            </a>
            {tool.github && (
              <a 
                href={tool.github} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center text-accent-400 hover:text-accent-300 text-sm"
              >
                <Github className="w-4 h-4 mr-2" />
                GitHub Repository
              </a>
            )}
            <a 
              href={tool.documentation} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center text-accent-400 hover:text-accent-300 text-sm"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Documentation
            </a>
          </div>
        </div>

        <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
          <h4 className="text-md font-semibold text-foundry-100 mb-3 flex items-center">
            <Shield className="w-4 h-4 mr-2" />
            Community Support
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Community Support</span>
              <span className="text-sm text-foundry-100">{tool.communitySupport ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">License</span>
              <span className="text-sm text-foundry-100">{tool.license}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foundry-300">Source Code</span>
              <span className="text-sm text-foundry-100">{tool.github ? 'Available' : 'Not Available'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderInstallation = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <Download className="w-4 h-4 mr-2" />
          Installation Guide
        </h3>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-2">Installation Method</h4>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-1 bg-accent-600 text-white rounded text-sm">
                {tool.installation.method.toUpperCase()}
              </span>
            </div>
          </div>
          
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-2">Requirements</h4>
            <ul className="space-y-1">
              {tool.installation.requirements.map((req, index) => (
                <li key={index} className="text-sm text-foundry-300 flex items-center">
                  <CheckCircle className="w-3 h-3 mr-2 text-green-500" />
                  {req}
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-2">Instructions</h4>
            <p className="text-sm text-foundry-300">{tool.installation.instructions}</p>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => onToolInstall(tool)}
              disabled={installationStatus === 'installing'}
              className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {installationStatus === 'installing' ? 'Installing...' : 'Install Tool'}
            </button>
            <button
              onClick={() => onToolConfigure(tool)}
              className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
            >
              Configure
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderIntegration = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <Code className="w-4 h-4 mr-2" />
          Integration Details
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">API Information</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">API Type</span>
                <span className="text-sm text-foundry-100">{tool.integration.apiType.toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Authentication</span>
                <span className="text-sm text-foundry-100">{tool.integration.authentication}</span>
              </div>
              {tool.integration.rateLimit && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Rate Limit</span>
                  <span className="text-sm text-foundry-100">{tool.integration.rateLimit}</span>
                </div>
              )}
            </div>
          </div>
          
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Endpoints</h4>
            <div className="space-y-1">
              {tool.integration.endpoints.map((endpoint, index) => (
                <div key={index} className="text-sm text-foundry-300 font-mono bg-foundry-700 px-2 py-1 rounded">
                  {endpoint}
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-4">
          <button
            onClick={() => setConnectionStatus('connecting')}
            className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
          >
            Test Connection
          </button>
        </div>
      </div>
    </div>
  );

  const renderCommunity = () => (
    <div className="space-y-6">
      <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4 flex items-center">
          <Users className="w-4 h-4 mr-2" />
          Community Support
        </h3>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-semibold text-foundry-100 mb-3">Community Features</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Community Support</span>
                  <span className="text-sm text-foundry-100">{tool.communitySupport ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Open Source</span>
                  <span className="text-sm text-foundry-100">Yes</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foundry-300">Contributions Welcome</span>
                  <span className="text-sm text-foundry-100">Yes</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-md font-semibold text-foundry-100 mb-3">Get Involved</h4>
              <div className="space-y-2">
                <button
                  onClick={() => onCommunitySupport(tool)}
                  className="w-full px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 text-sm"
                >
                  Join Community
                </button>
                <button className="w-full px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm">
                  Report Issues
                </button>
                <button className="w-full px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm">
                  Contribute Code
                </button>
              </div>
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
                <span className="text-sm text-foundry-300">SysML Version</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.sysmlSupport}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Requirements</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.requirements ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Simulation</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.simulation ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foundry-300">Collaboration</span>
                <span className="text-sm text-foundry-100">{tool.capabilities.collaboration ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-md font-semibold text-foundry-100 mb-3">Diagram Types</h4>
            <div className="flex flex-wrap gap-2">
              {tool.capabilities.diagramTypes.map((type, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-foundry-700 text-foundry-300 rounded text-sm"
                >
                  {type.toUpperCase()}
                </span>
              ))}
            </div>
            
            <h4 className="text-md font-semibold text-foundry-100 mb-3 mt-4">Export Formats</h4>
            <div className="flex flex-wrap gap-2">
              {tool.capabilities.exportFormats.map((format, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-accent-600 text-white rounded text-sm"
                >
                  {format}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'installation': return renderInstallation();
      case 'integration': return renderIntegration();
      case 'community': return renderCommunity();
      case 'capabilities': return renderCapabilities();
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
            <p className="text-foundry-400">Open Source MBSE Tool</p>
          </div>
          <div className="flex items-center space-x-2">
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
            { id: 'overview', label: 'Overview', icon: <Globe className="w-4 h-4" /> },
            { id: 'installation', label: 'Installation', icon: <Download className="w-4 h-4" /> },
            { id: 'integration', label: 'Integration', icon: <Code className="w-4 h-4" /> },
            { id: 'community', label: 'Community', icon: <Users className="w-4 h-4" /> },
            { id: 'capabilities', label: 'Capabilities', icon: <Star className="w-4 h-4" /> }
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

// Export the tools array for use in other components
export { openSourceTools }; 