import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';

const pipelineGroups = [
  {
    area: 'MBSE',
    description: 'Model-Based Systems Engineering',
    tools: [
      { name: 'SysML Tool', desc: 'System Modeling' },
      { name: 'ModelCenter', desc: 'Workflow Orchestration' },
    ],
  },
  {
    area: 'Digital Twins',
    description: 'High-Fidelity Digital Representations',
    tools: [
      { name: 'Omniverse', desc: 'High-Fidelity Sensing' },
    ],
  },
  {
    area: 'M&S Testbed',
    description: 'Modeling & Simulation Testbed',
    tools: [
      { name: 'STK', desc: 'Scenario Simulation' },
      { name: 'AFSIM', desc: 'Constructive Simulation' },
      { name: 'IsaacSim', desc: 'Robotics & Simulation' },
      { name: 'Ansys CFD', desc: 'Computational Fluid Dynamics' },
      { name: 'OpenFoam', desc: 'Open Source CFD' },
      { name: 'Lab Environment', desc: 'Physical or Virtual Lab Setup' },
      { name: 'Near Earth Orbit', desc: 'Simulation in Near Earth Orbit' },
      { name: 'Far Earth Orbit', desc: 'Simulation in Far Earth Orbit' },
    ],
  },
  {
    area: 'Analysis',
    description: 'Scenario & Results Analysis',
    tools: [
      { name: 'MATLAB', desc: 'Parametric Scripting' },
      { name: 'MATLAB (Visualization)', desc: 'Results Visualization' },
      { name: 'Excel', desc: 'Results Storage' },
    ],
  },
];

// Custom MultiSelect Component
function MultiSelect({ options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative w-full mb-2">
      <button
        type="button"
        className="w-full text-left px-3 py-2 rounded border border-[#29344d] bg-[#1a2332] text-[#b8c7e0] font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00b4a0] focus:border-[#00b4a0] transition-colors"
        onClick={() => setOpen(o => !o)}
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected.length > 0 ? selected.join(', ') : 'Select...'}
        <span className="float-right">▼</span>
      </button>
      {open && (
        <ul
          className="absolute z-30 mt-1 w-full bg-[#232b3b] border border-[#29344d] rounded shadow-xl max-h-60 overflow-auto" style={{ backgroundColor: '#232b3b', boxShadow: '0 8px 32px 0 rgba(0,0,0,0.85)' }}
          tabIndex={-1}
          role="listbox"
        >
          {options.map(opt => (
            <li
              key={opt.name}
              className={`px-4 py-2 cursor-pointer select-none flex items-center gap-2 ${selected.includes(opt.name) ? 'bg-[#223a5e] text-[#7ed6df]' : 'text-[#b8c7e0] hover:bg-[#29344d]'}`}
              onClick={() => {
                if (selected.includes(opt.name)) {
                  onChange(selected.filter(s => s !== opt.name));
                } else {
                  onChange([...selected, opt.name]);
                }
              }}
              role="option"
              aria-selected={selected.includes(opt.name)}
              tabIndex={0}
            >
              <input
                type="checkbox"
                checked={selected.includes(opt.name)}
                readOnly
                className="accent-[#00b4a0] bg-[#232b3b] border-[#29344d] rounded"
              />
              {opt.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Add below the pipeline cards
function SimulationToolTraceability() {
  const [activeTab, setActiveTab] = useState('browser');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const artifacts = [
    { id: 'REQ-001', type: 'Requirement', name: 'High-Fidelity Simulation', description: 'System shall support high-fidelity simulation using Omniverse and IsaacSim', status: 'approved', tags: ['simulation', 'omniverse', 'isaacsim'] },
    { id: 'REQ-002', type: 'Requirement', name: 'Real-time Data Processing', description: 'System shall process simulation data in real-time', status: 'approved', tags: ['real-time', 'data', 'processing'] },
    { id: 'BLK-001', type: 'Block', name: 'Omniverse Integration', description: 'Integration with NVIDIA Omniverse for 3D simulation', status: 'review', tags: ['omniverse', 'integration'] },
    { id: 'BLK-002', type: 'Block', name: 'IsaacSim Robotics', description: 'Robotics simulation using IsaacSim', status: 'approved', tags: ['isaacsim', 'robotics'] },
    { id: 'BLK-003', type: 'Block', name: 'Ansys CFD Module', description: 'Computational Fluid Dynamics with Ansys', status: 'approved', tags: ['ansys', 'cfd'] },
    { id: 'TEST-001', type: 'TestCase', name: 'Simulation Accuracy Test', description: 'Verify simulation accuracy > 95%', status: 'verified', tags: ['test', 'accuracy', 'simulation'] },
    { id: 'TEST-002', type: 'TestCase', name: 'Real-time Performance Test', description: 'Verify real-time performance of simulation tools', status: 'verified', tags: ['test', 'performance', 'real-time'] },
    { id: 'CODE-001', type: 'CodeModule', name: 'SimulationIntegration.py', description: 'Python integration for simulation tools', status: 'approved', tags: ['code', 'python', 'integration'] }
  ];
  const links = [
    { id: 'LINK-001', sourceId: 'REQ-001', targetId: 'BLK-001', type: 'satisfies', description: 'Omniverse integration satisfies high-fidelity simulation requirement' },
    { id: 'LINK-002', sourceId: 'REQ-002', targetId: 'BLK-002', type: 'satisfies', description: 'IsaacSim robotics satisfies real-time data processing' },
    { id: 'LINK-003', sourceId: 'BLK-001', targetId: 'TEST-001', type: 'verifiedBy', description: 'Simulation accuracy test verifies Omniverse integration' },
    { id: 'LINK-004', sourceId: 'BLK-002', targetId: 'TEST-002', type: 'verifiedBy', description: 'Performance test verifies IsaacSim robotics' },
    { id: 'LINK-005', sourceId: 'BLK-003', targetId: 'TEST-001', type: 'implements', description: 'Ansys CFD module implements simulation accuracy' },
    { id: 'LINK-006', sourceId: 'CODE-001', targetId: 'BLK-001', type: 'implements', description: 'Python code implements Omniverse integration' }
  ];
  const filteredArtifacts = artifacts.filter(a => (filterType === 'all' || a.type === filterType) && (a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.description.toLowerCase().includes(searchTerm.toLowerCase()) || a.id.toLowerCase().includes(searchTerm.toLowerCase())));
  const tabList = [
    { id: 'browser', label: 'Artifact Browser', icon: '📁' },
    { id: 'links', label: 'Link Builder', icon: '🔗' },
    { id: 'matrix', label: 'Traceability Matrix', icon: '📊' },
    { id: 'impact', label: 'Impact Analyzer', icon: '🎯' },
    { id: 'coverage', label: 'Test Coverage', icon: '✅' }
  ];
  return (
    <div className="bg-foundry-800 rounded-lg p-6 mt-16">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-foundry-100">Simulation Tool Traceability Platform</h3>
          <p className="text-foundry-400 text-sm">End-to-end traceability with model-agnostic linking</p>
        </div>
        {/* Removed Export SysML button */}
      </div>
      <div className="flex border-b border-foundry-700 mb-6">
        {tabList.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab.id ? 'text-accent-400 border-b-2 border-accent-400' : 'text-foundry-400 hover:text-accent-400'}`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      {/* Tab Content */}
      {activeTab === 'browser' && (
        <div>
          <div className="flex gap-4 mb-4">
            <select className="bg-foundry-900 border border-foundry-700 rounded px-3 py-2 text-foundry-100" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="Requirement">Requirement</option>
              <option value="Block">Block</option>
              <option value="TestCase">Test Case</option>
              <option value="CodeModule">Code Module</option>
            </select>
            <input className="bg-foundry-900 border border-foundry-700 rounded px-3 py-2 text-foundry-100 flex-1" placeholder="Search artifacts..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredArtifacts.map(a => (
              <div key={a.id} className="bg-foundry-900 rounded-lg p-4 border border-foundry-700">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{a.type === 'Requirement' ? '📋' : a.type === 'Block' ? '🧩' : a.type === 'TestCase' ? '🧪' : a.type === 'CodeModule' ? '💻' : '📄'}</span>
                  <span className="font-semibold text-foundry-100">{a.id}</span>
                  <span className={`ml-auto text-xs rounded px-2 py-1 ${a.status === 'approved' ? 'bg-blue-900 text-blue-300' : a.status === 'review' ? 'bg-yellow-900 text-yellow-300' : a.status === 'verified' ? 'bg-green-900 text-green-300' : 'bg-foundry-800 text-foundry-400'}`}>{a.status}</span>
                </div>
                <div className="font-bold text-foundry-100 mb-1">{a.name}</div>
                <div className="text-foundry-400 text-sm mb-2">{a.description}</div>
                <div className="flex flex-wrap gap-1">
                  {a.tags.map(tag => (
                    <span key={tag} className="bg-foundry-800 text-foundry-300 text-xs px-2 py-1 rounded">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'links' && (
        <div className="text-foundry-300">Link Builder coming soon...</div>
      )}
      {activeTab === 'matrix' && (
        <div className="text-foundry-300">Traceability Matrix coming soon...</div>
      )}
      {activeTab === 'impact' && (
        <div className="text-foundry-300">Impact Analyzer coming soon...</div>
      )}
      {activeTab === 'coverage' && (
        <div className="text-foundry-300">Test Coverage coming soon...</div>
      )}
    </div>
  );
}

export default function ThreadPipeline() {
  // State for selected tools in each group (multi-select)
  const [selectedTools, setSelectedTools] = useState(
    pipelineGroups.map(group => group.tools.map(tool => tool.name))
  );

  const handleSelect = (groupIdx, selectedOptions) => {
    setSelectedTools(selectedTools =>
      selectedTools.map((sel, idx) => (idx === groupIdx ? selectedOptions : sel))
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-foundry-100 mb-6">Tools / Technologies</h1>
      <p className="text-foundry-400 mb-6">
        This digital thread pipeline integrates MBSE, digital twins, M&S testbed, and analysis tools. Each card below summarizes the key technology area and the tools integrated within it.
      </p>
      <div className="flex flex-wrap gap-8 justify-center">
        {/* MBSE */}
        {pipelineGroups.slice(0, 1).map((group, groupIdx) => {
          const selected = selectedTools[groupIdx];
          return (
            <div key={group.area} className="bg-foundry-900 border border-foundry-800 rounded-lg p-8 min-w-[280px] max-w-sm shadow-md flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="text-green-400" size={22} />
                <span className="text-xl font-semibold text-foundry-100">{group.area}</span>
              </div>
              <div className="text-foundry-400 text-sm mb-4">{group.description}</div>
              <MultiSelect
                options={group.tools}
                selected={selected}
                onChange={opts => handleSelect(groupIdx, opts)}
              />
              <div className="text-foundry-400 text-xs mt-2">
                {group.tools.filter(tool => selected.includes(tool.name)).map(tool => (
                  <div key={tool.name}>{tool.desc}</div>
                ))}
              </div>
            </div>
          );
        })}
        {/* Digital Twins */}
        {pipelineGroups.slice(1, 2).map((group, groupIdx) => {
          const idx = 1;
          const selected = selectedTools[idx];
          return (
            <div key={group.area} className="bg-foundry-900 border border-foundry-800 rounded-lg p-8 min-w-[280px] max-w-sm shadow-md flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="text-green-400" size={22} />
                <span className="text-xl font-semibold text-foundry-100">{group.area}</span>
              </div>
              <div className="text-foundry-400 text-sm mb-4">{group.description}</div>
              <MultiSelect
                options={group.tools}
                selected={selected}
                onChange={opts => handleSelect(idx, opts)}
              />
              <div className="text-foundry-400 text-xs mt-2">
                {group.tools.filter(tool => selected.includes(tool.name)).map(tool => (
                  <div key={tool.name}>{tool.desc}</div>
                ))}
              </div>
            </div>
          );
        })}
        {/* M&S Testbed */}
        {pipelineGroups.slice(2, 3).map((group, groupIdx) => {
          const idx = 2;
          const selected = selectedTools[idx];
          return (
            <div key={group.area} className="bg-foundry-900 border border-foundry-800 rounded-lg p-8 min-w-[280px] max-w-sm shadow-md flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="text-green-400" size={22} />
                <span className="text-xl font-semibold text-foundry-100">{group.area}</span>
              </div>
              <div className="text-foundry-400 text-sm mb-4">{group.description}</div>
              <MultiSelect
                options={group.tools}
                selected={selected}
                onChange={opts => handleSelect(idx, opts)}
              />
              <div className="text-foundry-400 text-xs mt-2">
                {group.tools.filter(tool => selected.includes(tool.name)).map(tool => (
                  <div key={tool.name}>{tool.desc}</div>
                ))}
              </div>
            </div>
          );
        })}
        {/* Analysis */}
        {pipelineGroups.slice(3, 4).map((group, groupIdx) => {
          const idx = 3;
          const selected = selectedTools[idx];
          return (
            <div key={group.area} className="bg-foundry-900 border border-foundry-800 rounded-lg p-8 min-w-[280px] max-w-sm shadow-md flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="text-green-400" size={22} />
                <span className="text-xl font-semibold text-foundry-100">{group.area}</span>
              </div>
              <div className="text-foundry-400 text-sm mb-4">{group.description}</div>
              <MultiSelect
                options={group.tools}
                selected={selected}
                onChange={opts => handleSelect(idx, opts)}
              />
              <div className="text-foundry-400 text-xs mt-2">
                {group.tools.filter(tool => selected.includes(tool.name)).map(tool => (
                  <div key={tool.name}>{tool.desc}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <SimulationToolTraceability />
    </div>
  );
} 