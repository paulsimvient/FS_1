import React, { useState } from 'react';
import {
  GitBranch,
  Layers,
  Database,
  Cpu,
  Network,
  Cloud,
  Zap,
  Shield,
  Target,
  BarChart3,
  Settings,
  Play,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Building,
  Server,
  Monitor,
  Activity,
  FileText,
  Code,
  TestTube,
  Globe,
  Lock,
  Unlock,
  RefreshCw,
  Download,
  Upload,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import MBSEToolFlowEditor from '../components/MBSEToolFlowEditor';
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext';

interface IntegrationStatus {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'error' | 'pending';
  lastSync: string;
  dataPoints: number;
}

interface DigitalTwin {
  id: string;
  name: string;
  type: 'hardware' | 'software' | 'system';
  status: 'active' | 'inactive' | 'error';
  lastUpdate: string;
  isaacSimScenario?: string;
}

interface TraceabilityItem {
  id: string;
  requirement: string;
  testCase: string;
  component: string;
  status: 'verified' | 'pending' | 'failed';
  lastVerified: string;
}

const StratFacPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useDigitalTestbed();
  const projectId = state.currentProject?.id || 'default-project';
  const [activeTab, setActiveTab] = useState<'overview' | 'pipeline' | 'twins' | 'traceability' | 'deployment' | 'mbse'>('overview');
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus[]>([
    {
      id: 'isaacsim',
      name: 'IsaacSim Simulation Engine',
      status: 'connected',
      lastSync: '2 minutes ago',
      dataPoints: 15420
    },
    {
      id: 'telemetry',
      name: 'Telemetry Data Stream',
      status: 'connected',
      lastSync: '30 seconds ago',
      dataPoints: 8920
    },
    {
      id: 'sysml',
      name: 'SysML Requirements',
      status: 'connected',
      lastSync: '5 minutes ago',
      dataPoints: 156
    },
    {
      id: 'testbed',
      name: 'Digital Testbed API',
      status: 'connected',
      lastSync: '1 minute ago',
      dataPoints: 2340
    },
    {
      id: 'face',
      name: 'FACE Standards Compliance',
      status: 'pending',
      lastSync: 'Never',
      dataPoints: 0
    }
  ]);

  const [digitalTwins, setDigitalTwins] = useState<DigitalTwin[]>([
    {
      id: 'xm30-platform',
      name: 'XM30 Ground Combat Vehicle',
      type: 'system',
      status: 'active',
      lastUpdate: '1 minute ago',
      isaacSimScenario: 'ft morgan.usd'
    },
    {
      id: 'bradley-sensors',
      name: 'Bradley Sensor Suite',
      type: 'hardware',
      status: 'active',
      lastUpdate: '30 seconds ago',
      isaacSimScenario: 'bradley_test.usd'
    },
    {
      id: 'stratia-software',
      name: 'STRATIA Software Stack',
      type: 'software',
      status: 'active',
      lastUpdate: '2 minutes ago'
    },
    {
      id: 'ec-hardware',
      name: 'EC Series Edge Compute',
      type: 'hardware',
      status: 'inactive',
      lastUpdate: '1 hour ago'
    }
  ]);

  const [traceabilityItems, setTraceabilityItems] = useState<TraceabilityItem[]>([
    {
      id: 'req-001',
      requirement: '360° Situational Awareness',
      testCase: 'TEST-004: XM30 EO/IR Camera Suite',
      component: 'xm30-eo-ir-suite',
      status: 'verified',
      lastVerified: '2 hours ago'
    },
    {
      id: 'req-002',
      requirement: 'Real-time Data Processing < 100ms',
      testCase: 'TEST-001: Real-time Data Processing',
      component: 'data-processor',
      status: 'verified',
      lastVerified: '1 hour ago'
    },
    {
      id: 'req-003',
      requirement: 'Secure Authentication & Access',
      testCase: 'TEST-003: Authentication Security',
      component: 'auth-system',
      status: 'pending',
      lastVerified: 'Never'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
      case 'active':
      case 'verified':
        return 'text-green-400';
      case 'disconnected':
      case 'inactive':
      case 'pending':
        return 'text-yellow-400';
      case 'error':
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
      case 'active':
      case 'verified':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'disconnected':
      case 'inactive':
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'error':
      case 'failed':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      default:
        return <Circle className="w-4 h-4 text-gray-400" />;
    }
  };

  const Circle = ({ className }: { className?: string }) => (
    <div className={`w-4 h-4 rounded-full border-2 border-current ${className}`} />
  );

  const handleDigitalTestEnvironmentClick = () => {
    navigate('/scenario-builder');
  };

  const pipelineSteps = [
    {
      id: 'requirements',
      label: 'Requirements Definition',
      icon: <FileText className="w-6 h-6 text-white" />, 
      color: 'bg-blue-600',
      description: 'SysML models define system requirements and architecture',
      pseudo: [
        'Requirement: Bradley must detect obstacles within 50m in all directions.',
        'Requirement: Sensor fusion for Lidar, Camera, Radar.',
        'Requirement: Data latency < 100ms.'
      ]
    },
    {
      id: 'twin',
      label: 'Digital Twin Creation',
      icon: <Layers className="w-6 h-6 text-white" />, 
      color: 'bg-purple-600',
      description: 'Virtual representations of hardware and software components',
      pseudo: [
        'Digital Twin: Bradley 3D model with Lidar, Camera, Radar sensors.',
        'Sensor mounting points and FOV configured.',
        'Edge compute hardware (EC Hyper) emulated.'
      ]
    },
    {
      id: 'isaacsim',
      label: 'IsaacSim Simulation',
      icon: <Cpu className="w-6 h-6 text-white" />, 
      color: 'bg-green-600',
      description: '3D physics simulation and sensor data generation',
      pseudo: [
        'Scenario: Bradley traverses urban terrain.',
        'Sensor data streamed: Lidar, Camera, Radar.',
        'Simulated GPS and IMU data.'
      ]
    },
    {
      id: 'telemetry',
      label: 'Telemetry Collection',
      icon: <Activity className="w-6 h-6 text-white" />, 
      color: 'bg-yellow-600',
      description: 'Real-time data streams from simulated sensors',
      pseudo: [
        'Lidar: 10,000 points/sec',
        'Camera: 30 FPS, 1920x1080',
        'Radar: 5 Hz, range 100m',
        'IMU: 100 Hz, 6 DOF'
      ]
    },
    {
      id: 'validation',
      label: 'Validation & Testing',
      icon: <TestTube className="w-6 h-6 text-white" />, 
      color: 'bg-red-600',
      description: 'Automated test execution and requirement verification',
      pseudo: [
        'Test: Obstacle detection latency < 100ms. Result: PASS.',
        'Test: Sensor fusion accuracy > 95%. Result: PASS.',
        'Test: Data loss < 0.1%. Result: PASS.'
      ]
    },
    {
      id: 'deploy',
      label: 'Deployment',
      icon: <Zap className="w-6 h-6 text-white" />, 
      color: 'bg-indigo-600',
      description: 'Push-button deployment to physical systems',
      pseudo: [
        'Software deployed to EC Hyper edge computer.',
        'Bradley vehicle ready for field test.',
        'Deployment log: Success.'
      ]
    }
  ];

  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Building className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foundry-100">StratFac</h1>
              <p className="text-foundry-400">Digital Engineering Environment & Testbed Pipeline</p>
            </div>
          </div>
          <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/50 rounded-lg p-4">
            <p className="text-foundry-300 text-sm">
              <strong>StratFac</strong> enables rapid, modular, model-based digital engineering and systems integration for defense applications. 
              This integration pipeline connects StratFac's digital thread with the Digital Testbed platform for end-to-end traceability.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-foundry-800 mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: <Monitor className="w-4 h-4" /> },
            { id: 'pipeline', label: 'Integration Pipeline', icon: <GitBranch className="w-4 h-4" /> },
            { id: 'twins', label: 'Digital Test Environment', icon: <Layers className="w-4 h-4" />, onClick: handleDigitalTestEnvironmentClick },
            { id: 'traceability', label: 'Traceability', icon: <Target className="w-4 h-4" /> },
            { id: 'deployment', label: 'Deployment', icon: <Zap className="w-4 h-4" /> },
            { id: 'mbse', label: 'MBSE Tool Integration', icon: <Code className="w-4 h-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.onClick) {
                  tab.onClick();
                } else {
                  setActiveTab(tab.id as any);
                }
              }}
              className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-accent-400 border-b-2 border-accent-400'
                  : 'text-foundry-400 hover:text-foundry-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Pipeline Overview Summary */}
              <div className="bg-foundry-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-foundry-100 mb-2">Integrated Pipeline Overview</h3>
                <p className="text-foundry-300 mb-4">
                  This digital engineering pipeline integrates requirements management, system modeling, simulation, telemetry, validation, and deployment. The current state below summarizes which systems are connected and the latest data flowing through the pipeline.
                </p>
                {/* Pipeline Timeline Visualization */}
                <div className="flex flex-row items-center justify-between gap-2 mb-4">
                  {[
                    { id: 'req', label: 'Requirements', status: integrationStatus.find(s => s.id === 'sysml')?.status },
                    { id: 'model', label: 'Modeling', status: integrationStatus.find(s => s.id === 'sysml')?.status },
                    { id: 'sim', label: 'Simulation', status: integrationStatus.find(s => s.id === 'isaacsim')?.status },
                    { id: 'tele', label: 'Telemetry', status: integrationStatus.find(s => s.id === 'telemetry')?.status },
                    { id: 'val', label: 'Validation', status: integrationStatus.find(s => s.id === 'testbed')?.status },
                    { id: 'dep', label: 'Deployment', status: integrationStatus.find(s => s.id === 'face')?.status },
                  ].map((stage, idx, arr) => (
                    <React.Fragment key={stage.id}>
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 font-bold text-sm
                          ${stage.status === 'connected' ? 'bg-green-600 text-white' :
                            stage.status === 'pending' ? 'bg-yellow-500 text-white' :
                            stage.status === 'error' ? 'bg-red-600 text-white' :
                            'bg-foundry-700 text-foundry-300'}`}
                        >
                          {stage.label[0]}
                        </div>
                        <span className="text-xs text-foundry-300">{stage.label}</span>
                      </div>
                      {idx < arr.length - 1 && (
                        <div className="flex-1 h-1 bg-foundry-700 mx-1 rounded-full" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                  {integrationStatus.map(item => (
                    <div key={item.id} className="bg-foundry-700 rounded-lg p-4 flex flex-col">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-foundry-300">{item.name}</h4>
                        {getStatusIcon(item.status)}
                      </div>
                      <p className={`text-lg font-semibold ${getStatusColor(item.status)} capitalize`}>{item.status}</p>
                      <p className="text-xs text-foundry-500 mt-1">Last sync: {item.lastSync}</p>
                      <p className="text-xs text-foundry-500">Data points: {item.dataPoints.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pipeline' && (
            <>
              {/* Tool Selection Grid */}
              <ToolSelector />
              {/* Only keep the dynamic tool selector and integration architecture with selected tools, if present */}
              {/* Remove static Integration Architecture block entirely */}
            </>
          )}

          {activeTab === 'twins' && (
            <div className="space-y-6">
              <div className="bg-foundry-800 rounded-lg p-6">
                <h3 className="text-lg font-medium text-foundry-100 mb-4">Digital Twins</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {digitalTwins.map(twin => (
                    <div key={twin.id} className="bg-foundry-700 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-foundry-100">{twin.name}</h4>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(twin.status)}
                          <span className={`text-xs font-medium ${getStatusColor(twin.status)} capitalize`}>
                            {twin.status}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-foundry-400">Type:</span>
                          <span className="text-foundry-100 capitalize">{twin.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-foundry-400">Last Update:</span>
                          <span className="text-foundry-100">{twin.lastUpdate}</span>
                        </div>
                        {twin.isaacSimScenario && (
                          <div className="flex justify-between">
                            <span className="text-foundry-400">IsaacSim Scenario:</span>
                            <span className="text-foundry-100">{twin.isaacSimScenario}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'traceability' && (
            <div className="space-y-6">
              <TraceLinker />
            </div>
          )}

          {activeTab === 'deployment' && (
            <div className="space-y-6">
              <div className="bg-foundry-800 rounded-lg p-6">
                <h3 className="text-lg font-medium text-foundry-100 mb-4">Deployment Pipeline</h3>
                
                {/* MOSA/FACE Compliance */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-foundry-100 mb-3">MOSA/FACE Standards Compliance</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-900/20 border border-green-800/50 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <h5 className="font-medium text-foundry-100">FACE Units of Portability</h5>
                      </div>
                      <p className="text-sm text-foundry-400">
                        Software modules designed for reuse across platforms
                      </p>
                    </div>
                    
                    <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Lock className="w-5 h-5 text-blue-400" />
                        <h5 className="font-medium text-foundry-100">Open Architecture</h5>
                      </div>
                      <p className="text-sm text-foundry-400">
                        Modular design supporting vendor independence
                      </p>
                    </div>
                  </div>
                </div>

                {/* Deployment Stages */}
                <div className="space-y-4">
                  <h4 className="text-md font-medium text-foundry-100 mb-3">Deployment Stages</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-foundry-700 rounded-lg p-4 text-center">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold">1</span>
                      </div>
                      <h5 className="font-medium text-foundry-100 mb-1">Build</h5>
                      <p className="text-xs text-foundry-400">Compile & package</p>
                    </div>
                    
                    <div className="bg-foundry-700 rounded-lg p-4 text-center">
                      <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold">2</span>
                      </div>
                      <h5 className="font-medium text-foundry-100 mb-1">Test</h5>
                      <p className="text-xs text-foundry-400">Automated validation</p>
                    </div>
                    
                    <div className="bg-foundry-700 rounded-lg p-4 text-center">
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold">3</span>
                      </div>
                      <h5 className="font-medium text-foundry-100 mb-1">Deploy</h5>
                      <p className="text-xs text-foundry-400">Push to target</p>
                    </div>
                    
                    <div className="bg-foundry-700 rounded-lg p-4 text-center">
                      <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold">4</span>
                      </div>
                      <h5 className="font-medium text-foundry-100 mb-1">Monitor</h5>
                      <p className="text-xs text-foundry-400">Live telemetry</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mbse' && (
            <div className="mt-6">
              <MBSEToolFlowEditor projectId={projectId} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TOOL_LIST = [
  { id: 'doors', name: 'IBM DOORS', icon: '📋', useCase: 'Requirements', description: 'Enterprise-grade requirements traceability.' },
  { id: 'jama', name: 'Jama Connect', icon: '🔗', useCase: 'Requirements', description: 'Agile/hybrid requirements collaboration.' },
  { id: 'helix', name: 'Helix RM', icon: '🗂️', useCase: 'Requirements', description: 'ALM-integrated requirements management.' },
  { id: 'cameo', name: 'Cameo Systems Modeler', icon: '🧩', useCase: 'Modeling', description: 'Full SysML/UML support.' },
  { id: 'sparx', name: 'Sparx Enterprise Architect', icon: '🖥️', useCase: 'Modeling', description: 'Cost-effective SysML/UML/BPMN.' },
  { id: 'capella', name: 'Capella', icon: '🌐', useCase: 'Modeling', description: 'Arcadia method, systems architecture.' },
  { id: 'rhapsody', name: 'Rhapsody', icon: '💻', useCase: 'Modeling', description: 'Embedded/executable SysML.' },
  { id: 'modelon', name: 'Modelon Impact', icon: '⚙️', useCase: 'Modeling', description: 'Modelica/dynamic system modeling.' },
  { id: 'simulink', name: 'Simulink + Stateflow', icon: '📈', useCase: 'Simulation', description: 'Executable models, code generation.' },
  { id: 'scade', name: 'Ansys SCADE', icon: '🛡️', useCase: 'Simulation', description: 'Safety-critical embedded software.' },
  { id: 'openmbee', name: 'OpenMBEE', icon: '🔓', useCase: 'Collaboration', description: 'Open standards, model integration.' },
  { id: 'teamwork', name: 'Teamwork Cloud', icon: '☁️', useCase: 'Collaboration', description: 'Real-time SysML collaboration.' },
  { id: 'polarion', name: 'Siemens Polarion', icon: '🔄', useCase: 'Collaboration', description: 'ALM/MBSE/DevOps traceability.' },
  { id: 'magicgrid', name: 'MagicGrid', icon: '🧙', useCase: 'Specialized', description: 'Mission-centric MBSE, V&V.' },
  { id: 'sysmlv2', name: 'SysMLv2 Tools', icon: '🆕', useCase: 'Specialized', description: 'Future-proof SysML modeling.' },
];

function ToolSelector() {
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  // Group tools by useCase
  const grouped = TOOL_LIST.reduce((acc, tool) => {
    acc[tool.useCase] = acc[tool.useCase] || [];
    acc[tool.useCase].push(tool);
    return acc;
  }, {} as Record<string, typeof TOOL_LIST>);
  return (
    <div className="mb-8">
      <h3 className="text-lg font-bold text-foundry-100 mb-4">Select Tools to Integrate (DEMO)</h3>
      <div className="space-y-6">
        {Object.entries(grouped).map(([useCase, tools]) => (
          <div key={useCase}>
            <h4 className="text-md font-semibold text-accent-400 mb-2">{useCase}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              {tools.map(tool => (
                <div
                  key={tool.id}
                  className={`rounded-lg p-4 border-2 transition-colors cursor-pointer flex flex-col items-center text-center shadow-sm
                    ${selected.includes(tool.id) ? 'border-accent-500 bg-accent-500/10' : 'border-foundry-700 bg-foundry-900 hover:border-accent-400'}`}
                  onClick={() => toggle(tool.id)}
                >
                  <div className="text-3xl mb-2">{tool.icon}</div>
                  <div className="font-semibold text-foundry-100 mb-1">{tool.name}</div>
                  <div className="text-xs text-foundry-400 mb-1">{tool.useCase}</div>
                  <div className="text-xs text-foundry-300 mb-2">{tool.description}</div>
                  <input
                    type="checkbox"
                    checked={selected.includes(tool.id)}
                    onChange={() => toggle(tool.id)}
                    className="accent-accent-500"
                    onClick={e => e.stopPropagation()}
                  />
                  <span className="text-xs text-accent-400 mt-1">{selected.includes(tool.id) ? 'Selected' : 'Click to select'}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IntegrationArchitecture() {
  // Use the same TOOL_LIST and selected state as ToolSelector
  // For demo, use local state; in a real app, lift state up or use context
  const [selected, setSelected] = useState<string[]>([]);

  // Group selected tools by their platform
  const stratfacUseCases = ['Requirements', 'Modeling', 'Collaboration', 'Specialized'];
  const testbedUseCases = ['Simulation']; // You can expand this as needed

  const stratfacTools = useMemo(() => TOOL_LIST.filter(tool => selected.includes(tool.id) && stratfacUseCases.includes(tool.useCase)), [selected]);
  const testbedTools = useMemo(() => TOOL_LIST.filter(tool => selected.includes(tool.id) && testbedUseCases.includes(tool.useCase)), [selected]);

  return (
    <div className="bg-foundry-800 rounded-lg p-6 mt-8 flex flex-col items-center">
      <h3 className="text-lg font-bold text-foundry-100 mb-8">Integration Architecture</h3>
      <div className="flex flex-row items-center justify-center w-full gap-12">
        {/* StratFac Digital Thread */}
        <div className="flex-1 bg-foundry-900 border border-blue-800 rounded-lg p-6 min-w-[260px]">
          <div className="flex items-center mb-2">
            <span className="text-2xl mr-2">☁️</span>
            <span className="font-bold text-foundry-100 text-lg">StratFac Digital Thread</span>
          </div>
          <ul className="list-disc pl-5 text-foundry-300">
            {stratfacTools.length === 0 && <li className="text-foundry-500">No tools selected</li>}
            {stratfacTools.map(tool => (
              <li key={tool.id} className="flex items-center gap-2 mb-1"><span className="text-lg">{tool.icon}</span> {tool.name}</li>
            ))}
          </ul>
        </div>
        {/* Integration Arrow */}
        <div className="flex flex-col items-center mx-8">
          <span className="text-accent-400 text-2xl mb-2">→</span>
          <span className="text-foundry-400 text-sm">Integration</span>
          <span className="text-accent-400 text-2xl mt-2">→</span>
        </div>
        {/* Digital Testbed Platform */}
        <div className="flex-1 bg-foundry-900 border border-purple-800 rounded-lg p-6 min-w-[260px]">
          <div className="flex items-center mb-2">
            <span className="text-2xl mr-2">🗄️</span>
            <span className="font-bold text-foundry-100 text-lg">Digital Testbed Platform</span>
          </div>
          <ul className="list-disc pl-5 text-foundry-300">
            {testbedTools.length === 0 && <li className="text-foundry-500">No tools selected</li>}
            {testbedTools.map(tool => (
              <li key={tool.id} className="flex items-center gap-2 mb-1"><span className="text-lg">{tool.icon}</span> {tool.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

interface Artifact {
  id: string;
  type: 'Requirement' | 'Block' | 'TestCase' | 'CodeModule' | 'Document';
  name: string;
  description: string;
  status: 'draft' | 'review' | 'approved' | 'verified';
  tags: string[];
  created: string;
  modified: string;
}

interface TraceLink {
  id: string;
  sourceId: string;
  targetId: string;
  type: 'satisfies' | 'verifies' | 'verifiedBy' | 'implements' | 'tests' | 'depends_on' | 'contains';
  description?: string;
  created: string;
}

function TraceLinker() {
  const [artifacts, setArtifacts] = useState<Artifact[]>([
    {
      id: 'REQ-001',
      type: 'Requirement',
      name: '360° Situational Awareness',
      description: 'System shall provide 360-degree situational awareness within 100m range',
      status: 'approved',
      tags: ['safety', 'awareness', 'xm30'],
      created: '2024-01-15',
      modified: '2024-01-20'
    },
    {
      id: 'REQ-002',
      type: 'Requirement',
      name: 'Real-time Data Processing',
      description: 'System shall process sensor data with latency < 100ms',
      status: 'approved',
      tags: ['performance', 'real-time', 'sensors'],
      created: '2024-01-16',
      modified: '2024-01-21'
    },
    {
      id: 'BLK-001',
      type: 'Block',
      name: 'Sensor Fusion Module',
      description: 'Multi-sensor fusion algorithm for Lidar, Camera, Radar',
      status: 'review',
      tags: ['fusion', 'algorithm', 'sensors'],
      created: '2024-01-17',
      modified: '2024-01-22'
    },
    {
      id: 'BLK-002',
      type: 'Block',
      name: 'Data Processor',
      description: 'High-performance data processing unit',
      status: 'approved',
      tags: ['processing', 'performance', 'hardware'],
      created: '2024-01-18',
      modified: '2024-01-23'
    },
    {
      id: 'TEST-001',
      type: 'TestCase',
      name: 'Sensor Fusion Accuracy Test',
      description: 'Verify sensor fusion accuracy > 95%',
      status: 'verified',
      tags: ['test', 'accuracy', 'fusion'],
      created: '2024-01-19',
      modified: '2024-01-24'
    },
    {
      id: 'TEST-002',
      type: 'TestCase',
      name: 'Latency Performance Test',
      description: 'Verify data processing latency < 100ms',
      status: 'verified',
      tags: ['test', 'performance', 'latency'],
      created: '2024-01-20',
      modified: '2024-01-25'
    },
    {
      id: 'CODE-001',
      type: 'CodeModule',
      name: 'SensorFusion.cpp',
      description: 'C++ implementation of sensor fusion algorithm',
      status: 'approved',
      tags: ['code', 'cpp', 'fusion'],
      created: '2024-01-21',
      modified: '2024-01-26'
    }
  ]);

  const [links, setLinks] = useState<TraceLink[]>([
    {
      id: 'LINK-001',
      sourceId: 'REQ-001',
      targetId: 'BLK-001',
      type: 'satisfies',
      description: 'Sensor fusion provides situational awareness',
      created: '2024-01-20'
    },
    {
      id: 'LINK-002',
      sourceId: 'REQ-002',
      targetId: 'BLK-002',
      type: 'satisfies',
      description: 'Data processor enables real-time processing',
      created: '2024-01-21'
    },
    {
      id: 'LINK-003',
      sourceId: 'REQ-001',
      targetId: 'TEST-001',
      type: 'verifiedBy',
      description: 'Test verifies situational awareness requirement',
      created: '2024-01-22'
    },
    {
      id: 'LINK-004',
      sourceId: 'REQ-002',
      targetId: 'TEST-002',
      type: 'verifiedBy',
      description: 'Test verifies latency requirement',
      created: '2024-01-23'
    },
    {
      id: 'LINK-005',
      sourceId: 'BLK-001',
      targetId: 'CODE-001',
      type: 'implements',
      description: 'Code implements sensor fusion block',
      created: '2024-01-24'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'browser' | 'links' | 'matrix' | 'impact' | 'coverage'>('browser');
  const [selectedArtifact, setSelectedArtifact] = useState<string | null>(null);
  const [newLink, setNewLink] = useState<Partial<TraceLink>>({});
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredArtifacts = artifacts.filter(artifact => {
    const matchesType = filterType === 'all' || artifact.type === filterType;
    const matchesSearch = artifact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         artifact.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         artifact.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getArtifactById = (id: string) => artifacts.find(a => a.id === id);
  const getLinksForArtifact = (id: string) => links.filter(l => l.sourceId === id || l.targetId === id);

  const addLink = () => {
    if (!newLink.sourceId || !newLink.targetId || !newLink.type) return;
    
    const link: TraceLink = {
      id: `LINK-${Date.now()}`,
      sourceId: newLink.sourceId,
      targetId: newLink.targetId,
      type: newLink.type as any,
      description: newLink.description,
      created: new Date().toISOString().split('T')[0]
    };
    
    setLinks([...links, link]);
    setNewLink({});
  };

  const deleteLink = (linkId: string) => {
    setLinks(links.filter(l => l.id !== linkId));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'text-green-400';
      case 'approved': return 'text-blue-400';
      case 'review': return 'text-yellow-400';
      case 'draft': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Requirement': return '📋';
      case 'Block': return '🧩';
      case 'TestCase': return '🧪';
      case 'CodeModule': return '💻';
      case 'Document': return '📄';
      default: return '📄';
    }
  };

  const exportToSysML = () => {
    const sysmlData = {
      requirements: artifacts.filter(a => a.type === 'Requirement'),
      blocks: artifacts.filter(a => a.type === 'Block'),
      testCases: artifacts.filter(a => a.type === 'TestCase'),
      links: links
    };
    
    const blob = new Blob([JSON.stringify(sysmlData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'traceability-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-foundry-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-foundry-100">TraceLinker - MBSE Traceability Platform</h3>
          <p className="text-foundry-400 text-sm">End-to-end traceability with model-agnostic linking</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={exportToSysML}
            className="px-3 py-2 bg-accent-600 text-white rounded-md text-sm hover:bg-accent-700"
          >
            Export SysML
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-foundry-700 mb-6">
        {[
          { id: 'browser', label: 'Artifact Browser', icon: '📁' },
          { id: 'links', label: 'Link Builder', icon: '🔗' },
          { id: 'matrix', label: 'Traceability Matrix', icon: '📊' },
          { id: 'impact', label: 'Impact Analyzer', icon: '🎯' },
          { id: 'coverage', label: 'Test Coverage', icon: '✅' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-accent-400 border-b-2 border-accent-400'
                : 'text-foundry-400 hover:text-foundry-100'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'browser' && (
        <div>
          <div className="flex space-x-4 mb-4">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-foundry-700 text-foundry-100 rounded px-3 py-2"
            >
              <option value="all">All Types</option>
              <option value="Requirement">Requirements</option>
              <option value="Block">Blocks</option>
              <option value="TestCase">Test Cases</option>
              <option value="CodeModule">Code Modules</option>
              <option value="Document">Documents</option>
            </select>
            <input
              type="text"
              placeholder="Search artifacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-foundry-700 text-foundry-100 rounded px-3 py-2 flex-1"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredArtifacts.map(artifact => (
              <div
                key={artifact.id}
                className={`bg-foundry-700 rounded-lg p-4 border-2 cursor-pointer transition-colors ${
                  selectedArtifact === artifact.id ? 'border-accent-500' : 'border-foundry-600 hover:border-foundry-500'
                }`}
                onClick={() => setSelectedArtifact(artifact.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{getTypeIcon(artifact.type)}</span>
                    <span className="font-semibold text-foundry-100">{artifact.id}</span>
                  </div>
                  <span className={`text-xs font-medium ${getStatusColor(artifact.status)}`}>
                    {artifact.status}
                  </span>
                </div>
                <h4 className="font-medium text-foundry-100 mb-1">{artifact.name}</h4>
                <p className="text-sm text-foundry-400 mb-2">{artifact.description}</p>
                <div className="flex flex-wrap gap-1">
                  {artifact.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 text-xs bg-foundry-600 text-foundry-300 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'links' && (
        <div className="space-y-6">
          {/* Create New Link */}
          <div className="bg-foundry-700 rounded-lg p-4">
            <h4 className="font-medium text-foundry-100 mb-4">Create New Trace Link</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <select
                value={newLink.sourceId || ''}
                onChange={(e) => setNewLink({...newLink, sourceId: e.target.value})}
                className="bg-foundry-600 text-foundry-100 rounded px-3 py-2"
              >
                <option value="">Source Artifact</option>
                {artifacts.map(a => (
                  <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
                ))}
              </select>
              
              <select
                value={newLink.type || ''}
                onChange={(e) => setNewLink({...newLink, type: e.target.value as TraceLink['type']})}
                className="bg-foundry-600 text-foundry-100 rounded px-3 py-2"
              >
                <option value="">Link Type</option>
                <option value="satisfies">Satisfies</option>
                <option value="verifies">Verifies</option>
                <option value="implements">Implements</option>
                <option value="tests">Tests</option>
                <option value="depends_on">Depends On</option>
                <option value="contains">Contains</option>
              </select>
              
              <select
                value={newLink.targetId || ''}
                onChange={(e) => setNewLink({...newLink, targetId: e.target.value})}
                className="bg-foundry-600 text-foundry-100 rounded px-3 py-2"
              >
                <option value="">Target Artifact</option>
                {artifacts.map(a => (
                  <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
                ))}
              </select>
              
              <button
                onClick={addLink}
                disabled={!newLink.sourceId || !newLink.targetId || !newLink.type}
                className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 disabled:opacity-50"
              >
                Add Link
              </button>
            </div>
            <input
              type="text"
              placeholder="Link description (optional)"
              value={newLink.description || ''}
              onChange={(e) => setNewLink({...newLink, description: e.target.value})}
              className="bg-foundry-600 text-foundry-100 rounded px-3 py-2 w-full mt-4"
            />
          </div>

          {/* Existing Links */}
          <div>
            <h4 className="font-medium text-foundry-100 mb-4">Existing Trace Links</h4>
            <div className="space-y-2">
              {links.map(link => {
                const source = getArtifactById(link.sourceId);
                const target = getArtifactById(link.targetId);
                return (
                  <div key={link.id} className="bg-foundry-700 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-foundry-400">{source?.id}</span>
                        <span className="text-accent-400">→</span>
                        <span className="text-sm text-foundry-400">{target?.id}</span>
                      </div>
                      <span className="px-2 py-1 text-xs bg-accent-600 text-white rounded">
                        {link.type}
                      </span>
                      {link.description && (
                        <span className="text-sm text-foundry-400">{link.description}</span>
                      )}
                    </div>
                    <button
                      onClick={() => deleteLink(link.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'matrix' && (
        <div>
          <h4 className="font-medium text-foundry-100 mb-4">Traceability Matrix</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-foundry-700">
                  <th className="text-left p-2 text-foundry-400">Requirement</th>
                  <th className="text-left p-2 text-foundry-400">Block</th>
                  <th className="text-left p-2 text-foundry-400">Test Case</th>
                  <th className="text-left p-2 text-foundry-400">Code</th>
                </tr>
              </thead>
              <tbody>
                {artifacts.filter(a => a.type === 'Requirement').map(req => (
                  <tr key={req.id} className="border-b border-foundry-700">
                    <td className="p-2 text-foundry-100">{req.id}</td>
                    <td className="p-2">
                      {links.filter(l => l.sourceId === req.id && l.type === 'satisfies')
                        .map(l => getArtifactById(l.targetId)?.id).join(', ') || '-'}
                    </td>
                    <td className="p-2">
                      {links.filter(l => l.sourceId === req.id && l.type === 'verifiedBy')
                        .map(l => getArtifactById(l.targetId)?.id).join(', ') || '-'}
                    </td>
                    <td className="p-2">
                      {links.filter(l => l.sourceId === req.id && l.type === 'implements')
                        .map(l => getArtifactById(l.targetId)?.id).join(', ') || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'impact' && (
        <div>
          <h4 className="font-medium text-foundry-100 mb-4">Impact Analysis</h4>
          <div className="mb-4">
            <select
              value={selectedArtifact || ''}
              onChange={(e) => setSelectedArtifact(e.target.value)}
              className="bg-foundry-700 text-foundry-100 rounded px-3 py-2"
            >
              <option value="">Select an artifact to analyze...</option>
              {artifacts.map(a => (
                <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
              ))}
            </select>
          </div>
          
          {selectedArtifact && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-foundry-700 rounded-lg p-4">
                <h5 className="font-medium text-foundry-100 mb-3">Upstream Dependencies</h5>
                <div className="space-y-2">
                  {links.filter(l => l.targetId === selectedArtifact).map(link => {
                    const source = getArtifactById(link.sourceId);
                    return (
                      <div key={link.id} className="flex items-center space-x-2 text-sm">
                        <span className="text-accent-400">←</span>
                        <span className="text-foundry-100">{source?.id}</span>
                        <span className="text-foundry-400">({link.type})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="bg-foundry-700 rounded-lg p-4">
                <h5 className="font-medium text-foundry-100 mb-3">Downstream Impact</h5>
                <div className="space-y-2">
                  {links.filter(l => l.sourceId === selectedArtifact).map(link => {
                    const target = getArtifactById(link.targetId);
                    return (
                      <div key={link.id} className="flex items-center space-x-2 text-sm">
                        <span className="text-foundry-100">{target?.id}</span>
                        <span className="text-accent-400">→</span>
                        <span className="text-foundry-400">({link.type})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'coverage' && (
        <div>
          <h4 className="font-medium text-foundry-100 mb-4">Test Coverage Dashboard</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-foundry-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-foundry-100">
                {artifacts.filter(a => a.type === 'Requirement').length}
              </div>
              <div className="text-sm text-foundry-400">Total Requirements</div>
            </div>
            <div className="bg-foundry-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-foundry-100">
                {artifacts.filter(a => a.type === 'TestCase').length}
              </div>
              <div className="text-sm text-foundry-400">Test Cases</div>
            </div>
            <div className="bg-foundry-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-foundry-100">
                {Math.round((links.filter(l => l.type === 'verifiedBy').length / 
                  artifacts.filter(a => a.type === 'Requirement').length) * 100)}%
              </div>
              <div className="text-sm text-foundry-400">Coverage</div>
            </div>
          </div>
          
          <div className="bg-foundry-700 rounded-lg p-4">
            <h5 className="font-medium text-foundry-100 mb-3">Requirements Without Tests</h5>
            <div className="space-y-2">
              {artifacts.filter(a => a.type === 'Requirement' && 
                !links.some(l => l.sourceId === a.id && l.type === 'verifiedBy')).map(req => (
                <div key={req.id} className="text-sm text-foundry-400">
                  {req.id} - {req.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StratFacPage; 