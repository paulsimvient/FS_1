import React, { useEffect, useState } from 'react';
import { Template, TestConfigParameter } from './Templates';
import { exampleTemplates } from './Templates';
import { existingTemplates } from './Templates';
import IsaacSimIntegration from '../components/IsaacSim/IsaacSimIntegration';
import { 
  Play, 
  Pause, 
  Square, 
  Settings, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText, 
  Layers, 
  Globe, 
  Network, 
  HardDrive, 
  Activity, 
  Zap, 
  Eye, 
  Download, 
  Upload, 
  Trash2, 
  Plus, 
  Minus, 
  RotateCcw, 
  Save, 
  Loader2, 
  Terminal, 
  Database, 
  Server, 
  Wifi, 
  WifiOff, 
  Power, 
  PowerOff, 
  Monitor, 
  BarChart3,
  Rocket,
  Cpu,
  Gauge,
  Map,
  Satellite,
  Bot,
  Stethoscope,
  Code,
  Cloud,
  Shield
} from 'lucide-react';

const templates: Template[] = [
  ...existingTemplates,
  ...exampleTemplates
];

// Simulation environment configurations
interface SimulationEnvironment {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  tools: SimulationTool[];
  visualization: string;
  launchEndpoint: string;
}

interface SimulationTool {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  status: 'available' | 'unavailable' | 'running';
  endpoint?: string;
  launchCommand?: string;
}

const simulationEnvironments: SimulationEnvironment[] = [
  {
    id: 'terrain',
    name: 'Terrain & Geospatial',
    description: '3D terrain visualization with Cesium, satellite imagery, and geospatial analysis',
    icon: Map,
    visualization: 'cesium',
    launchEndpoint: '/api/simulation/launch-terrain',
    tools: [
      {
        id: 'cesium',
        name: 'Cesium 3D Globe',
        description: 'Interactive 3D globe with terrain and satellite data',
        icon: Globe,
        status: 'available',
        endpoint: '/api/cesium/status'
      },
             {
         id: 'isaac-sim',
         name: 'Isaac Sim',
         description: 'NVIDIA Isaac Sim for robotics and autonomous systems',
         icon: Bot,
         status: 'available',
         endpoint: '/api/isaac-sim/status',
         launchCommand: '/api/launch-isaacsim'
       },
      {
        id: 'stk',
        name: 'STK (Systems Tool Kit)',
        description: 'Space and defense analysis tool',
        icon: Satellite,
        status: 'unavailable'
      }
    ]
  },
  {
    id: 'robotics',
    name: 'Robotics & Automation',
    description: 'Robot simulation, control algorithms, and automation testing',
    icon: Bot,
    visualization: '3d-robot',
    launchEndpoint: '/api/simulation/launch-robotics',
    tools: [
      {
        id: 'isaac-sim',
        name: 'Isaac Sim',
        description: 'NVIDIA Isaac Sim for robotics simulation',
        icon: Bot,
        status: 'available',
        endpoint: '/api/isaac-sim/status',
        launchCommand: '/api/launch-isaacsim'
      },
      {
        id: 'ros2',
        name: 'ROS2',
        description: 'Robot Operating System 2',
        icon: Cpu,
        status: 'available',
        endpoint: '/api/ros2/status'
      },
      {
        id: 'gazebo',
        name: 'Gazebo',
        description: '3D robotics simulator',
        icon: Eye,
        status: 'unavailable'
      }
    ]
  },
  {
    id: 'space',
    name: 'Space & Satellite',
    description: 'Satellite constellation simulation, orbital mechanics, and space mission analysis',
    icon: Satellite,
    visualization: 'orbital',
    launchEndpoint: '/api/simulation/launch-space',
    tools: [
      {
        id: 'stk',
        name: 'STK (Systems Tool Kit)',
        description: 'Space and defense analysis tool',
        icon: Satellite,
        status: 'available',
        endpoint: '/api/stk/status'
      },
             {
         id: 'isaac-sim',
         name: 'Isaac Sim',
         description: 'Spacecraft simulation and testing',
         icon: Bot,
         status: 'available',
         endpoint: '/api/isaac-sim/status',
         launchCommand: '/api/launch-isaacsim'
       },
      {
        id: 'matlab',
        name: 'MATLAB/Simulink',
        description: 'Mathematical computing and simulation',
        icon: BarChart3,
        status: 'unavailable'
      }
    ]
  },
  {
    id: 'software',
    name: 'Software & Systems',
    description: 'Software testing, system simulation, and virtual environments',
    icon: Code,
    visualization: 'software-test',
    launchEndpoint: '/api/simulation/launch-software',
    tools: [
      {
        id: 'docker',
        name: 'Docker',
        description: 'Containerized software testing',
        icon: Cloud,
        status: 'available',
        endpoint: '/api/docker/status'
      },
      {
        id: 'jenkins',
        name: 'Jenkins',
        description: 'Continuous integration and testing',
        icon: Server,
        status: 'available',
        endpoint: '/api/jenkins/status'
      },
      {
        id: 'virtualbox',
        name: 'VirtualBox',
        description: 'Virtual machine testing',
        icon: Monitor,
        status: 'unavailable'
      }
    ]
  },
  {
    id: 'medical',
    name: 'Medical & Healthcare',
    description: 'Medical device simulation, compliance testing, and healthcare systems',
    icon: Stethoscope,
    visualization: 'medical-device',
    launchEndpoint: '/api/simulation/launch-medical',
    tools: [
      {
        id: 'fda-sim',
        name: 'FDA Simulator',
        description: 'Medical device compliance testing',
        icon: Shield,
        status: 'available',
        endpoint: '/api/fda-sim/status'
      },
             {
         id: 'isaac-sim',
         name: 'Isaac Sim',
         description: 'Medical device physical simulation',
         icon: Bot,
         status: 'available',
         endpoint: '/api/isaac-sim/status',
         launchCommand: '/api/launch-isaacsim'
       },
      {
        id: 'matlab',
        name: 'MATLAB/Simulink',
        description: 'Medical algorithm simulation',
        icon: BarChart3,
        status: 'unavailable'
      }
    ]
  },
  {
    id: 'custom',
    name: 'Custom Environment',
    description: 'Custom simulation environment with configurable tools and parameters',
    icon: Settings,
    visualization: 'custom',
    launchEndpoint: '/api/simulation/launch-custom',
    tools: [
             {
         id: 'isaac-sim',
         name: 'Isaac Sim',
         description: 'NVIDIA Isaac Sim for custom simulations',
         icon: Bot,
         status: 'available',
         endpoint: '/api/isaac-sim/status',
         launchCommand: '/api/launch-isaacsim'
       },
      {
        id: 'matlab',
        name: 'MATLAB/Simulink',
        description: 'Custom mathematical simulation',
        icon: BarChart3,
        status: 'available',
        endpoint: '/api/matlab/status'
      },
      {
        id: 'python',
        name: 'Python Simulation',
        description: 'Custom Python-based simulation',
        icon: Code,
        status: 'available',
        endpoint: '/api/python-sim/status'
      }
    ]
  }
];

export type { SimulationEnvironment, SimulationTool };
export { simulationEnvironments };

export default function DigitalTwinTestPage() {
  const [template, setTemplate] = useState<Template | null>(null);
  const [values, setValues] = useState<{ [key: string]: any }>({});
  const [notes, setNotes] = useState<{ [key: string]: string }>({});
  const [step, setStep] = useState(1);
  const [selectedEnvironment, setSelectedEnvironment] = useState<SimulationEnvironment | null>(null);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [simulationStatus, setSimulationStatus] = useState<'idle' | 'launching' | 'running' | 'completed' | 'error'>('idle');
  const [activeTab, setActiveTab] = useState<'config' | 'environment' | 'tools' | 'launch' | 'monitor'>('config');

  // On mount, read template id and tools from query param and load template/tools
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tid = params.get('template');
    const toolsParam = params.get('tools');
    if (tid) {
      const t = templates.find((t: Template) => t.id === tid);
      setTemplate(t || null);
      // Auto-select environment based on template
      if (t?.testConfig?.environment) {
        const env = simulationEnvironments.find(e => e.id === t.testConfig?.environment);
        setSelectedEnvironment(env || null);
      }
      // Pre-select tools from query param if present
      if (toolsParam) {
        const toolList = toolsParam.split(',').map(s => s.trim()).filter(Boolean);
        setSelectedTools(toolList);
      } else if (t && t.technologies) {
        // If no tools param, default to selected simulation tools from template
        const defaultTools = (t.technologies || [])
          .filter(tech => tech.selected && tech.category === 'Simulation')
          .map(tech => tech.id);
        setSelectedTools(defaultTools);
      }
    }
  }, []);

  if (!template) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-accent-600" />
        <p className="text-foundry-300">Loading template...</p>
      </div>
    </div>
  );

  const testConfig = template.testConfig;
  if (!testConfig) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <AlertTriangle className="w-8 h-8 mx-auto mb-4 text-red-500" />
        <p className="text-foundry-300">No test configuration for this template.</p>
      </div>
    </div>
  );

  // Render parameter input with enhanced styling
  const renderParamInput = (param: TestConfigParameter) => {
    const baseClasses = "w-full p-3 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 focus:border-accent-500 focus:ring-1 focus:ring-accent-500 transition-colors";
    
    switch (param.type) {
      case 'string':
        return (
          <input 
            type="text" 
            value={values[param.name] || ''} 
            onChange={e => setValues(v => ({ ...v, [param.name]: e.target.value }))} 
            className={baseClasses}
            placeholder={`Enter ${param.name.toLowerCase()}...`}
          />
        );
      case 'number':
        return (
          <input 
            type="number" 
            value={values[param.name] || ''} 
            onChange={e => setValues(v => ({ ...v, [param.name]: e.target.value }))} 
            className={baseClasses}
            placeholder="0"
          />
        );
      case 'boolean':
        return (
          <div className="flex items-center space-x-3">
            <input 
              type="checkbox" 
              checked={!!values[param.name]} 
              onChange={e => setValues(v => ({ ...v, [param.name]: e.target.checked }))} 
              className="w-4 h-4 text-accent-600 bg-foundry-700 border-foundry-600 rounded focus:ring-accent-500"
            />
            <span className="text-foundry-300">Enable {param.name}</span>
          </div>
        );
      case 'select':
        return (
          <select 
            value={values[param.name] || ''} 
            onChange={e => setValues(v => ({ ...v, [param.name]: e.target.value }))}
            className={baseClasses}
          >
            <option value="">Select {param.name.toLowerCase()}...</option>
            {param.options?.map((opt: string) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        );
      case 'multiselect':
        return (
          <select 
            multiple 
            value={values[param.name] || []} 
            onChange={e => {
              const opts = Array.from(e.target.selectedOptions).map((o: any) => o.value);
              setValues(v => ({ ...v, [param.name]: opts }));
            }}
            className={baseClasses}
          >
            {param.options?.map((opt: string) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        );
      case 'file':
        return (
          <div className="space-y-2">
            <input 
              type="file" 
              onChange={e => setValues(v => ({ ...v, [param.name]: e.target.files?.[0] }))} 
              className="block w-full text-foundry-100 bg-foundry-700 border border-foundry-600 rounded p-2 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-accent-600 file:text-white hover:file:bg-accent-700"
            />
            {values[param.name] && (
              <div className="flex items-center space-x-2 text-sm text-foundry-400">
                <FileText className="w-4 h-4" />
                <span>{values[param.name].name}</span>
                <button
                  onClick={() => setValues(v => ({ ...v, [param.name]: null }))}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Environment-specific visualization component
  const renderEnvironmentVisualization = () => {
    if (!selectedEnvironment) return null;

    switch (selectedEnvironment.visualization) {
      case 'cesium':
        return (
          <div className="bg-foundry-800 rounded-lg p-4 h-64 flex items-center justify-center">
            <div className="text-center">
              <Globe className="w-16 h-16 mx-auto mb-4 text-accent-600" />
              <p className="text-foundry-300">Cesium 3D Globe Visualization</p>
              <p className="text-sm text-foundry-400">Interactive terrain and satellite data</p>
            </div>
          </div>
        );
      case '3d-robot':
                 return (
           <div className="bg-foundry-800 rounded-lg p-4 h-64 flex items-center justify-center">
             <div className="text-center">
               <Bot className="w-16 h-16 mx-auto mb-4 text-accent-600" />
               <p className="text-foundry-300">3D Robot Simulation</p>
               <p className="text-sm text-foundry-400">Robot model and control visualization</p>
             </div>
           </div>
         );
      case 'orbital':
        return (
          <div className="bg-foundry-800 rounded-lg p-4 h-64 flex items-center justify-center">
            <div className="text-center">
              <Satellite className="w-16 h-16 mx-auto mb-4 text-accent-600" />
              <p className="text-foundry-300">Orbital Visualization</p>
              <p className="text-sm text-foundry-400">Satellite orbits and mission planning</p>
            </div>
          </div>
        );
      case 'software-test':
        return (
          <div className="bg-foundry-800 rounded-lg p-4 h-64 flex items-center justify-center">
            <div className="text-center">
              <Code className="w-16 h-16 mx-auto mb-4 text-accent-600" />
              <p className="text-foundry-300">Software Test Environment</p>
              <p className="text-sm text-foundry-400">Code execution and testing interface</p>
            </div>
          </div>
        );
      case 'medical-device':
        return (
          <div className="bg-foundry-800 rounded-lg p-4 h-64 flex items-center justify-center">
            <div className="text-center">
              <Stethoscope className="w-16 h-16 mx-auto mb-4 text-accent-600" />
              <p className="text-foundry-300">Medical Device Simulation</p>
              <p className="text-sm text-foundry-400">Device testing and compliance interface</p>
            </div>
          </div>
        );
      default:
        return (
          <div className="bg-foundry-800 rounded-lg p-4 h-64 flex items-center justify-center">
            <div className="text-center">
              <Settings className="w-16 h-16 mx-auto mb-4 text-accent-600" />
              <p className="text-foundry-300">Custom Environment</p>
              <p className="text-sm text-foundry-400">Configurable simulation interface</p>
            </div>
          </div>
        );
    }
  };

  // Launch simulation
  const launchSimulation = async () => {
    setSimulationStatus('launching');
    
    try {
      // Prepare launch data
      const launchData = {
        template: template.id,
        environment: selectedEnvironment?.id,
        tools: selectedTools,
        parameters: values,
        notes: notes
      };

      // Launch based on environment
      const endpoint = selectedEnvironment?.launchEndpoint || '/api/simulation/launch';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(launchData)
      });

      if (response.ok) {
        const result = await response.json();
        if (result.status === 'success') {
          setSimulationStatus('running');
          // Navigate to monitoring page or show success
          console.log('Simulation launched successfully:', result);
        } else {
          setSimulationStatus('error');
          console.error('Launch failed:', result.message);
        }
      } else {
        setSimulationStatus('error');
        console.error('Launch request failed');
      }
    } catch (error) {
      setSimulationStatus('error');
      console.error('Error launching simulation:', error);
    }
  };

  const isValid = testConfig.parameters.every((p: TestConfigParameter) => 
    !p.required || values[p.name] !== undefined && values[p.name] !== ''
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foundry-100 mb-2">
          Digital Twin Test: {template.title}
        </h1>
        <p className="text-foundry-300 text-lg">{testConfig.description}</p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-foundry-800 rounded-lg p-1 mb-6">
        <div className="flex space-x-1">
          {[
            { id: 'config', label: 'Configuration', icon: Settings },
            { id: 'environment', label: 'Environment', icon: Globe },
            { id: 'tools', label: 'Simulation Tools', icon: Cpu },
            { id: 'launch', label: 'Launch', icon: Rocket },
            { id: 'monitor', label: 'Monitor', icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-accent-600 text-white'
                    : 'text-foundry-300 hover:text-foundry-100 hover:bg-foundry-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content based on active tab */}
      <div className="space-y-6">
        {activeTab === 'config' && (
          <div className="bg-foundry-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-6">Test Configuration</h2>
            <form className="space-y-6">
              {testConfig.parameters.map((param: TestConfigParameter) => (
                <div key={param.name} className="space-y-2">
                  <label className="block font-semibold text-foundry-100">
                    {param.description || param.name}
                    {param.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {renderParamInput(param)}
                  <textarea
                    placeholder="Add notes/elaboration (optional)"
                    value={notes[param.name] || ''}
                    onChange={e => setNotes(n => ({ ...n, [param.name]: e.target.value }))}
                    className="w-full p-3 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 focus:border-accent-500 focus:ring-1 focus:ring-accent-500 transition-colors"
                    rows={2}
                  />
                </div>
              ))}
            </form>
          </div>
        )}

        {activeTab === 'environment' && (
          <div className="bg-foundry-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-6">Simulation Environment</h2>
            
            {/* Environment Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {simulationEnvironments.map((env) => {
                const Icon = env.icon;
                const isSelected = selectedEnvironment?.id === env.id;
                
                return (
                  <div
                    key={env.id}
                    onClick={() => setSelectedEnvironment(env)}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      isSelected
                        ? 'border-accent-500 bg-accent-500/10'
                        : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <Icon className={`w-6 h-6 ${isSelected ? 'text-accent-500' : 'text-foundry-400'}`} />
                      <h3 className="font-semibold text-foundry-100">{env.name}</h3>
                    </div>
                    <p className="text-sm text-foundry-400">{env.description}</p>
                  </div>
                );
              })}
            </div>

            {/* Environment Visualization */}
            {selectedEnvironment && (
              <div>
                <h3 className="text-lg font-semibold text-foundry-100 mb-4">
                  {selectedEnvironment.name} Visualization
                </h3>
                {renderEnvironmentVisualization()}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="bg-foundry-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-6">Simulation Tools</h2>
            
            {selectedEnvironment ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedEnvironment.tools.map((tool) => {
                    const Icon = tool.icon;
                    const isSelected = selectedTools.includes(tool.id);
                    const isAvailable = tool.status === 'available';
                    
                    return (
                      <div
                        key={tool.id}
                        className={`p-4 border rounded-lg transition-all ${
                          isAvailable
                            ? isSelected
                              ? 'border-accent-500 bg-accent-500/10 cursor-pointer'
                              : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500 cursor-pointer'
                            : 'border-foundry-700 bg-foundry-800 opacity-50 cursor-not-allowed'
                        }`}
                        onClick={() => {
                          if (isAvailable) {
                            setSelectedTools(prev => 
                              isSelected 
                                ? prev.filter(t => t !== tool.id)
                                : [...prev, tool.id]
                            );
                          }
                        }}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Icon className={`w-6 h-6 ${
                              isSelected ? 'text-accent-500' : 'text-foundry-400'
                            }`} />
                            <h3 className="font-semibold text-foundry-100">{tool.name}</h3>
                          </div>
                          <div className={`w-2 h-2 rounded-full ${
                            tool.status === 'available' ? 'bg-green-500' :
                            tool.status === 'running' ? 'bg-yellow-500' : 'bg-red-500'
                          }`} />
                        </div>
                        <p className="text-sm text-foundry-400 mb-3">{tool.description}</p>
                        {!isAvailable && (
                          <p className="text-xs text-red-400">Tool not available</p>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                {/* Isaac Sim Integration */}
                {selectedTools.includes('isaac-sim') && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-foundry-100 mb-4">Isaac Sim Control</h3>
                    <IsaacSimIntegration />
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Globe className="w-16 h-16 mx-auto mb-4 text-foundry-400" />
                <p className="text-foundry-300">Please select a simulation environment first</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'launch' && (
          <div className="bg-foundry-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-6">Launch Simulation</h2>
            
            {/* Configuration Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-foundry-700 rounded-lg p-4">
                <h3 className="font-semibold text-foundry-100 mb-3">Configuration</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-foundry-400">Template:</span>
                    <span className="text-foundry-100">{template.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foundry-400">Environment:</span>
                    <span className="text-foundry-100">{selectedEnvironment?.name || 'Not selected'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foundry-400">Tools:</span>
                    <span className="text-foundry-100">{selectedTools.length} selected</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foundry-400">Parameters:</span>
                    <span className="text-foundry-100">{testConfig.parameters.length} configured</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-foundry-700 rounded-lg p-4">
                <h3 className="font-semibold text-foundry-100 mb-3">Status</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      simulationStatus === 'idle' ? 'bg-gray-500' :
                      simulationStatus === 'launching' ? 'bg-yellow-500' :
                      simulationStatus === 'running' ? 'bg-green-500' :
                      simulationStatus === 'completed' ? 'bg-blue-500' : 'bg-red-500'
                    }`} />
                    <span className="text-foundry-100 capitalize">{simulationStatus}</span>
                  </div>
                  {simulationStatus === 'launching' && (
                    <div className="flex items-center space-x-2 text-yellow-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Launching simulation...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Launch Button */}
            <div className="flex justify-center">
              <button
                onClick={launchSimulation}
                disabled={!isValid || !selectedEnvironment || selectedTools.length === 0 || simulationStatus === 'launching'}
                className="px-8 py-4 bg-accent-600 text-white rounded-lg hover:bg-accent-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 text-lg font-semibold"
              >
                {simulationStatus === 'launching' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Launching...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-5 h-5" />
                    <span>Launch Simulation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'monitor' && (
          <div className="bg-foundry-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foundry-100 mb-6">Simulation Monitor</h2>
            
            {simulationStatus === 'running' ? (
              <div className="space-y-6">
                {/* Real-time monitoring would go here */}
                <div className="bg-foundry-700 rounded-lg p-4">
                  <h3 className="font-semibold text-foundry-100 mb-3">Live Status</h3>
                  <div className="flex items-center space-x-2 text-green-400">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span>Simulation is running</span>
                  </div>
                </div>
                
                {/* Isaac Sim Integration for monitoring */}
                <IsaacSimIntegration />
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="w-16 h-16 mx-auto mb-4 text-foundry-400" />
                <p className="text-foundry-300">No active simulation to monitor</p>
                <p className="text-sm text-foundry-400">Launch a simulation first to see monitoring data</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 