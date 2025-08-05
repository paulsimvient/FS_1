import React, { useState } from 'react';

interface Technology {
  id: string;
  name: string;
  category: string;
  version?: string;
  description: string;
  selected: boolean;
}

interface MBSEProcess {
  id: string;
  name: string;
  description: string;
  stages: string[];
  selected: boolean;
}

interface PipelineStage {
  id: string;
  name: string;
  description: string;
  tools: string[];
  inputs: string[];
  outputs: string[];
  order: number;
}

interface Template {
  id: string;
  title: string;
  description: string;
  useCase: string;
  technologies: Technology[];
  mbseProcess: MBSEProcess | null;
  pipelineStages: PipelineStage[];
  inputs: string[];
  outputs: string[];
  simulationTools: string[];
  createdAt: Date;
  updatedAt: Date;
}

const defaultTechnologies: Technology[] = [
  // MBSE Tools
  { id: 'cameo', name: 'Cameo Systems Modeler', category: 'MBSE', description: 'SysML modeling and simulation', selected: false },
  { id: 'rhapsody', name: 'IBM Rhapsody', category: 'MBSE', description: 'Model-based systems engineering', selected: false },
  { id: 'capella', name: 'Capella (Arcadia)', category: 'MBSE', description: 'Open source SysML with Arcadia methodology', selected: false },
  { id: 'modelcenter', name: 'ModelCenter', category: 'MBSE', description: 'Integration and optimization platform', selected: false },
  { id: 'magicdraw', name: 'MagicDraw', category: 'MBSE', description: 'UML/SysML modeling tool', selected: false },
  { id: 'jama', name: 'Jama Connect', category: 'Requirements', description: 'Requirements management platform', selected: false },
  { id: 'doors', name: 'IBM DOORS', category: 'Requirements', description: 'Requirements management system', selected: false },
  
  // Simulation Tools
  { id: 'matlab', name: 'MATLAB/Simulink', category: 'Simulation', description: 'Mathematical computing and simulation', selected: false },
  { id: 'stk', name: 'STK (Systems Tool Kit)', category: 'Simulation', description: 'Space and defense analysis', selected: false },
  { id: 'afsim', name: 'AFSIM', category: 'Simulation', description: 'Air Force simulation framework', selected: false },
  { id: 'omniverse', name: 'NVIDIA Omniverse', category: 'Simulation', description: '3D simulation and digital twin platform', selected: false },
  { id: 'isaacsim', name: 'Isaac Sim', category: 'Simulation', description: 'Robotics simulation platform', selected: false },
  { id: 'ros2', name: 'ROS2', category: 'Simulation', description: 'Robot Operating System', selected: false },
  
  // Version Control
  { id: 'git', name: 'Git', category: 'Version Control', description: 'Distributed version control system', selected: false },
  { id: 'svn', name: 'SVN', category: 'Version Control', description: 'Subversion version control', selected: false },
  { id: 'gitlab', name: 'GitLab', category: 'Version Control', description: 'Git repository management', selected: false },
  
  // Integration Tools
  { id: 'jenkins', name: 'Jenkins', category: 'CI/CD', description: 'Continuous integration server', selected: false },
  { id: 'github-actions', name: 'GitHub Actions', category: 'CI/CD', description: 'Automated workflow platform', selected: false },
  { id: 'docker', name: 'Docker', category: 'Containerization', description: 'Container platform', selected: false },
];

const defaultMBSEProcesses: MBSEProcess[] = [
  {
    id: 'v-model',
    name: 'V-Model Development',
    description: 'Traditional V-model systems engineering approach',
    stages: ['Requirements Analysis', 'System Design', 'Component Design', 'Implementation', 'Component Testing', 'Integration Testing', 'System Testing', 'Acceptance Testing'],
    selected: false
  },
  {
    id: 'arcadia',
    name: 'Arcadia Methodology',
    description: 'Model-based systems engineering with Capella and Arcadia approach',
    stages: ['Operational Analysis', 'System Analysis', 'Logical Architecture', 'Physical Architecture', 'EPBS Architecture', 'Validation & Verification'],
    selected: false
  },
  {
    id: 'agile-mbse',
    name: 'Agile MBSE',
    description: 'Iterative MBSE with rapid feedback cycles',
    stages: ['Sprint Planning', 'Model Development', 'Simulation', 'Validation', 'Review', 'Retrospective'],
    selected: false
  },
  {
    id: 'spiral',
    name: 'Spiral Development',
    description: 'Risk-driven iterative development model',
    stages: ['Planning', 'Risk Analysis', 'Engineering', 'Evaluation'],
    selected: false
  },
  {
    id: 'waterfall',
    name: 'Waterfall MBSE',
    description: 'Sequential development approach',
    stages: ['Requirements', 'Design', 'Implementation', 'Verification', 'Maintenance'],
    selected: false
  }
];

const defaultPipelineStages: PipelineStage[] = [
  {
    id: 'requirements',
    name: 'Requirements Analysis',
    description: 'Define and analyze system requirements',
    tools: ['Jama Connect', 'IBM DOORS', 'Cameo'],
    inputs: ['Stakeholder needs', 'Operational requirements', 'Regulatory constraints'],
    outputs: ['Requirements specification', 'Traceability matrix'],
    order: 1
  },
  {
    id: 'architecture',
    name: 'System Architecture',
    description: 'Design system architecture and interfaces',
    tools: ['Cameo', 'IBM Rhapsody', 'ModelCenter'],
    inputs: ['Requirements specification', 'System constraints'],
    outputs: ['Architecture models', 'Interface specifications'],
    order: 2
  },
  {
    id: 'simulation',
    name: 'Simulation & Analysis',
    description: 'Perform system simulation and analysis',
    tools: ['MATLAB', 'STK', 'Omniverse', 'Isaac Sim'],
    inputs: ['Architecture models', 'Performance requirements'],
    outputs: ['Simulation results', 'Performance analysis'],
    order: 3
  },
  {
    id: 'validation',
    name: 'Validation & Verification',
    description: 'Validate system against requirements',
    tools: ['ModelCenter', 'Cameo', 'Test frameworks'],
    inputs: ['Simulation results', 'Requirements specification'],
    outputs: ['Validation reports', 'Compliance documentation'],
    order: 4
  },
  {
    id: 'deployment',
    name: 'Deployment & Integration',
    description: 'Deploy and integrate system components',
    tools: ['Docker', 'Jenkins', 'GitLab'],
    inputs: ['Validated components', 'Integration requirements'],
    outputs: ['Deployed system', 'Integration documentation'],
    order: 5
  }
];

const existingTemplates: Template[] = [
  {
    id: 'template-1',
    title: 'Complex Defense System Design',
    description: 'Design of multi-subsystem defense platform (e.g., UAV, missile, radar network)',
    useCase: 'Design of multi-subsystem defense platform (e.g., UAV, missile, radar network)',
    technologies: defaultTechnologies.filter(t => ['cameo', 'rhapsody', 'modelcenter', 'stk', 'afsim', 'matlab', 'omniverse'].includes(t.id)),
    mbseProcess: defaultMBSEProcesses.find(p => p.id === 'v-model') || null,
    pipelineStages: defaultPipelineStages,
    inputs: ['Operational requirements', 'Mission profiles', 'Regulatory constraints'],
    outputs: ['Traceable architecture', 'Performance reports', 'Certification artifacts'],
    simulationTools: ['AFSIM', 'STK', 'MATLAB', 'Simulink', 'Omniverse'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  }
];

type WizardStep = 'overview' | 'technologies' | 'mbse-process' | 'pipeline' | 'inputs-outputs' | 'review';

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>(existingTemplates);
  const [currentStep, setCurrentStep] = useState<WizardStep>('overview');
  const [showWizard, setShowWizard] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [editingTitleValue, setEditingTitleValue] = useState<string>('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  // Wizard state
  const [wizardData, setWizardData] = useState<Partial<Template>>({
    title: '',
    description: '',
    useCase: '',
    technologies: [...defaultTechnologies],
    mbseProcess: null,
    pipelineStages: [...defaultPipelineStages],
    inputs: [],
    outputs: [],
    simulationTools: []
  });

  const steps: { id: WizardStep; title: string; description: string }[] = [
    { id: 'overview', title: 'Template Overview', description: 'Basic template information' },
    { id: 'technologies', title: 'Technologies', description: 'Select tools and technologies' },
    { id: 'mbse-process', title: 'MBSE Process', description: 'Choose development methodology' },
    { id: 'pipeline', title: 'Pipeline Stages', description: 'Configure workflow stages' },
    { id: 'inputs-outputs', title: 'Inputs & Outputs', description: 'Define data flow' },
    { id: 'review', title: 'Review & Save', description: 'Review and save template' }
  ];

  const handleCreateTemplate = () => {
    setWizardData({
      title: '',
      description: '',
      useCase: '',
      technologies: [...defaultTechnologies],
      mbseProcess: null,
      pipelineStages: [...defaultPipelineStages],
      inputs: [],
      outputs: [],
      simulationTools: []
    });
    setCurrentStep('overview');
    setShowWizard(true);
    setEditingTemplate(null);
  };

  const handleEditTemplate = (template: Template) => {
    setWizardData({
      ...template,
      technologies: [...defaultTechnologies].map(t => ({
        ...t,
        selected: template.technologies.some(selected => selected.id === t.id)
      }))
    });
    setCurrentStep('overview');
    setShowWizard(true);
    setEditingTemplate(template);
  };

  const handleSaveTemplate = () => {
    const newTemplate: Template = {
      id: editingTemplate?.id || `template-${Date.now()}`,
      title: wizardData.title || 'Untitled Template',
      description: wizardData.description || '',
      useCase: wizardData.useCase || '',
      technologies: wizardData.technologies?.filter(t => t.selected) || [],
      mbseProcess: wizardData.mbseProcess || null,
      pipelineStages: wizardData.pipelineStages || [],
      inputs: wizardData.inputs || [],
      outputs: wizardData.outputs || [],
      simulationTools: wizardData.simulationTools || [],
      createdAt: editingTemplate?.createdAt || new Date(),
      updatedAt: new Date()
    };

    if (editingTemplate) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? newTemplate : t));
    } else {
      setTemplates([...templates, newTemplate]);
    }
    
    setShowWizard(false);
    setEditingTemplate(null);
    setWizardData({});
  };

  const updateWizardData = (updates: Partial<Template>) => {
    setWizardData({ ...wizardData, ...updates });
  };

  const toggleTechnology = (techId: string) => {
    const updatedTechnologies = wizardData.technologies?.map(tech =>
      tech.id === techId ? { ...tech, selected: !tech.selected } : tech
    ) || [];
    updateWizardData({ technologies: updatedTechnologies });
  };

  const selectMBSEProcess = (processId: string) => {
    const process = defaultMBSEProcesses.find(p => p.id === processId);
    updateWizardData({ mbseProcess: process || null });
  };

  const addInput = (input: string) => {
    if (input.trim() && !wizardData.inputs?.includes(input.trim())) {
      updateWizardData({ inputs: [...(wizardData.inputs || []), input.trim()] });
    }
  };

  const removeInput = (input: string) => {
    updateWizardData({ inputs: wizardData.inputs?.filter(i => i !== input) || [] });
  };

  const addOutput = (output: string) => {
    if (output.trim() && !wizardData.outputs?.includes(output.trim())) {
      updateWizardData({ outputs: [...(wizardData.outputs || []), output.trim()] });
    }
  };

  const removeOutput = (output: string) => {
    updateWizardData({ outputs: wizardData.outputs?.filter(o => o !== output) || [] });
  };

  const addSimulationTool = (tool: string) => {
    if (tool.trim() && !wizardData.simulationTools?.includes(tool.trim())) {
      updateWizardData({ simulationTools: [...(wizardData.simulationTools || []), tool.trim()] });
    }
  };

  const removeSimulationTool = (tool: string) => {
    updateWizardData({ simulationTools: wizardData.simulationTools?.filter(t => t !== tool) || [] });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foundry-300 mb-2">Template Title</label>
              <input
                type="text"
                value={wizardData.title || ''}
                onChange={(e) => updateWizardData({ title: e.target.value })}
                className="w-full p-3 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                placeholder="Enter template title..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foundry-300 mb-2">Description</label>
              <textarea
                value={wizardData.description || ''}
                onChange={(e) => updateWizardData({ description: e.target.value })}
                className="w-full p-3 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 h-24"
                placeholder="Describe the template purpose and scope..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foundry-300 mb-2">Use Case</label>
              <textarea
                value={wizardData.useCase || ''}
                onChange={(e) => updateWizardData({ useCase: e.target.value })}
                className="w-full p-3 bg-foundry-700 border border-foundry-600 rounded text-foundry-100 h-24"
                placeholder="Describe the specific use case this template addresses..."
              />
            </div>
          </div>
        );

      case 'technologies':
        return (
          <div className="space-y-6">
            <p className="text-foundry-300 mb-4">Select the technologies and tools that will be used in this template:</p>
            {['MBSE', 'Requirements', 'Simulation', 'Version Control', 'CI/CD', 'Containerization'].map(category => (
              <div key={category} className="space-y-3">
                <h3 className="text-lg font-semibold text-foundry-100">{category}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {wizardData.technologies?.filter(tech => tech.category === category).map(tech => (
                    <div
                      key={tech.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        tech.selected
                          ? 'border-accent-500 bg-accent-500/10'
                          : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500'
                      }`}
                      onClick={() => toggleTechnology(tech.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={tech.selected}
                          onChange={() => toggleTechnology(tech.id)}
                          className="w-4 h-4 text-accent-600 bg-foundry-700 border-foundry-600 rounded focus:ring-accent-500"
                        />
                        <div>
                          <div className="font-medium text-foundry-100">{tech.name}</div>
                          <div className="text-sm text-foundry-400">{tech.description}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case 'mbse-process':
        return (
          <div className="space-y-6">
            <p className="text-foundry-300 mb-4">Choose the MBSE development process for this template:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {defaultMBSEProcesses.map(process => (
                <div
                  key={process.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    wizardData.mbseProcess?.id === process.id
                      ? 'border-accent-500 bg-accent-500/10'
                      : 'border-foundry-600 bg-foundry-700 hover:border-foundry-500'
                  }`}
                  onClick={() => selectMBSEProcess(process.id)}
                >
                  <div className="flex items-center space-x-3 mb-3">
                    <input
                      type="radio"
                      name="mbse-process"
                      checked={wizardData.mbseProcess?.id === process.id}
                      onChange={() => selectMBSEProcess(process.id)}
                      className="w-4 h-4 text-accent-600 bg-foundry-700 border-foundry-600 focus:ring-accent-500"
                    />
                    <div>
                      <div className="font-semibold text-foundry-100">{process.name}</div>
                      <div className="text-sm text-foundry-400">{process.description}</div>
                    </div>
                  </div>
                  <div className="text-sm text-foundry-300">
                    <strong>Stages:</strong> {process.stages.join(' → ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'pipeline':
        return (
          <div className="space-y-6">
            <p className="text-foundry-300 mb-4">Configure the pipeline stages and their order:</p>
            <div className="space-y-4">
              {wizardData.pipelineStages?.map((stage, index) => (
                <div key={stage.id} className="p-4 border border-foundry-600 rounded-lg bg-foundry-700">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="w-8 h-8 bg-accent-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        {stage.order}
                      </span>
                      <div>
                        <div className="font-semibold text-foundry-100">{stage.name}</div>
                        <div className="text-sm text-foundry-400">{stage.description}</div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <strong className="text-foundry-300">Tools:</strong>
                      <div className="text-foundry-400">{stage.tools.join(', ')}</div>
                    </div>
                    <div>
                      <strong className="text-foundry-300">Inputs:</strong>
                      <div className="text-foundry-400">{stage.inputs.join(', ')}</div>
                    </div>
                    <div>
                      <strong className="text-foundry-300">Outputs:</strong>
                      <div className="text-foundry-400">{stage.outputs.join(', ')}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'inputs-outputs':
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-foundry-100 mb-4">System Inputs</h3>
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Add new input..."
                    className="flex-1 p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addInput(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                      addInput(input.value);
                      input.value = '';
                    }}
                    className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {wizardData.inputs?.map((input, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-foundry-600 text-foundry-100 rounded-full flex items-center space-x-2"
                    >
                      <span>{input}</span>
                      <button
                        onClick={() => removeInput(input)}
                        className="text-foundry-400 hover:text-foundry-200"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foundry-100 mb-4">System Outputs</h3>
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Add new output..."
                    className="flex-1 p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addOutput(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      const output = e.currentTarget.previousElementSibling as HTMLInputElement;
                      addOutput(output.value);
                      output.value = '';
                    }}
                    className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {wizardData.outputs?.map((output, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-foundry-600 text-foundry-100 rounded-full flex items-center space-x-2"
                    >
                      <span>{output}</span>
                      <button
                        onClick={() => removeOutput(output)}
                        className="text-foundry-400 hover:text-foundry-200"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foundry-100 mb-4">Simulation Tools</h3>
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Add simulation tool..."
                    className="flex-1 p-2 bg-foundry-700 border border-foundry-600 rounded text-foundry-100"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addSimulationTool(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      const tool = e.currentTarget.previousElementSibling as HTMLInputElement;
                      addSimulationTool(tool.value);
                      tool.value = '';
                    }}
                    className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {wizardData.simulationTools?.map((tool, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-foundry-600 text-foundry-100 rounded-full flex items-center space-x-2"
                    >
                      <span>{tool}</span>
                      <button
                        onClick={() => removeSimulationTool(tool)}
                        className="text-foundry-400 hover:text-foundry-200"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'review':
        return (
          <div className="space-y-6">
            <div className="bg-foundry-700 border border-foundry-600 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foundry-100 mb-3">Template Summary</h3>
              <div className="space-y-3 text-sm">
                <div><strong className="text-foundry-300">Title:</strong> {wizardData.title}</div>
                <div><strong className="text-foundry-300">Description:</strong> {wizardData.description}</div>
                <div><strong className="text-foundry-300">Use Case:</strong> {wizardData.useCase}</div>
                <div><strong className="text-foundry-300">MBSE Process:</strong> {wizardData.mbseProcess?.name}</div>
                <div><strong className="text-foundry-300">Technologies:</strong> {wizardData.technologies?.filter(t => t.selected).length} selected</div>
                <div><strong className="text-foundry-300">Pipeline Stages:</strong> {wizardData.pipelineStages?.length || 0} stages</div>
                <div><strong className="text-foundry-300">Inputs:</strong> {wizardData.inputs?.length} defined</div>
                <div><strong className="text-foundry-300">Outputs:</strong> {wizardData.outputs?.length} defined</div>
                <div><strong className="text-foundry-300">Simulation Tools:</strong> {wizardData.simulationTools?.length} tools</div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'overview':
        return wizardData.title && wizardData.description && wizardData.useCase;
      case 'technologies':
        return wizardData.technologies?.some(t => t.selected);
      case 'mbse-process':
        return wizardData.mbseProcess;
      case 'pipeline':
        return (wizardData.pipelineStages?.length || 0) > 0;
      case 'inputs-outputs':
        return true; // Optional step
      case 'review':
        return true;
      default:
        return false;
    }
  };

  const nextStep = () => {
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id);
    }
  };

  const prevStep = () => {
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id);
    }
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates => templates.filter(t => t.id !== id));
    setDeleteConfirmId(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foundry-100">Templates</h1>
        <button 
          className="px-6 py-3 bg-accent-600 text-white rounded-lg hover:bg-accent-700 font-semibold"
          onClick={handleCreateTemplate}
        >
          Create New Template
        </button>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {templates.map((template) => (
          <div
            key={template.id}
            className={`bg-foundry-900 border rounded-lg p-6 shadow cursor-pointer transition-all ${
              selectedTemplate === template.id ? 'border-accent-500 ring-2 ring-accent-400' : 'border-foundry-700 hover:border-accent-400'
            }`}
            onClick={() => { setSelectedTemplate(template.id); handleEditTemplate(template); }}
          >
            <div className="flex items-center justify-between mb-4">
              {editingTitleId === template.id ? (
                <input
                  className="text-xl font-semibold text-foundry-100 bg-foundry-800 border border-foundry-600 rounded px-2 py-1 w-2/3"
                  value={editingTitleValue}
                  autoFocus
                  onChange={e => setEditingTitleValue(e.target.value)}
                  onBlur={() => {
                    setTemplates(templates.map(t => t.id === template.id ? { ...t, title: editingTitleValue } : t));
                    setEditingTitleId(null);
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      setTemplates(templates.map(t => t.id === template.id ? { ...t, title: editingTitleValue } : t));
                      setEditingTitleId(null);
                    } else if (e.key === 'Escape') {
                      setEditingTitleId(null);
                    }
                  }}
                />
              ) : (
                <h2
                  className="text-xl font-semibold text-foundry-100 cursor-pointer hover:underline"
                  title="Click to rename"
                  onClick={e => {
                    e.stopPropagation();
                    setEditingTitleId(template.id);
                    setEditingTitleValue(template.title);
                  }}
                >
                  {template.title}
                </h2>
              )}
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditTemplate(template);
                  }}
                  className="px-3 py-1 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 text-sm"
                >
                  Edit
                </button>
                {/* Delete Button */}
                <button
                  onClick={e => {
                    e.stopPropagation();
                    setDeleteConfirmId(template.id);
                  }}
                  className="px-3 py-1 bg-red-700 text-white rounded hover:bg-red-800 text-sm"
                  title="Delete Template"
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="text-foundry-300 mb-4">{template.description}</p>
            <div className="space-y-2 text-sm">
              <div><strong className="text-foundry-300">Use Case:</strong> {template.useCase}</div>
              <div><strong className="text-foundry-300">MBSE Process:</strong> {template.mbseProcess?.name}</div>
              <div><strong className="text-foundry-300">Technologies:</strong> {template.technologies.length} tools</div>
              <div><strong className="text-foundry-300">Pipeline Stages:</strong> {template.pipelineStages?.length || 0} stages</div>
            </div>
            {/* Delete Confirmation Dialog (in scope of template) */}
            {deleteConfirmId === template.id && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-foundry-800 border border-foundry-700 rounded-lg p-6">
                  <h2 className="text-lg font-bold text-foundry-100 mb-4">Confirm Delete</h2>
                  <p className="text-foundry-300 mb-4">Are you sure you want to delete the template "{template.title}"?</p>
                  <div className="flex gap-4">
                    <button
                      className="px-4 py-2 bg-red-700 text-white rounded hover:bg-red-800"
                      onClick={() => handleDeleteTemplate(template.id)}
                    >
                      Delete
                    </button>
                    <button
                      className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                      onClick={() => setDeleteConfirmId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Template Wizard Modal */}
      {showWizard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-foundry-800 border border-foundry-700 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-foundry-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foundry-100">
                  {editingTemplate ? 'Edit Template' : 'Create New Template'}
                </h2>
                <button
                  onClick={() => setShowWizard(false)}
                  className="text-foundry-400 hover:text-foundry-200"
                >
                  ✕
                </button>
              </div>
              
              {/* Breadcrumb Steps */}
              <div className="flex items-center space-x-2">
                {steps.map((step, index) => (
                  <React.Fragment key={step.id}>
                    <div
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                        currentStep === step.id
                          ? 'bg-accent-600 text-white'
                          : steps.findIndex(s => s.id === currentStep) > index
                          ? 'bg-accent-500/20 text-accent-400'
                          : 'bg-foundry-700 text-foundry-400'
                      }`}
                      onClick={() => setCurrentStep(step.id)}
                    >
                      <span className="w-6 h-6 rounded-full bg-current flex items-center justify-center text-xs font-semibold">
                        {index + 1}
                      </span>
                      <span className="hidden md:block">{step.title}</span>
                    </div>
                    {index < steps.length - 1 && (
                      <div className="w-4 h-px bg-foundry-600"></div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {renderStep()}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-foundry-700 flex justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 'overview'}
                className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowWizard(false)}
                  className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                >
                  Cancel
                </button>
                {currentStep === 'review' ? (
                  <button
                    onClick={handleSaveTemplate}
                    className="px-6 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 font-semibold"
                  >
                    Save Template
                  </button>
                ) : (
                  <button
                    onClick={nextStep}
                    disabled={!canProceed()}
                    className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 