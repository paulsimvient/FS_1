import React, { useEffect, useState, useCallback } from 'react';
import ReactFlow, { MiniMap, Controls, Background, addEdge, Connection, Edge, Node } from 'reactflow';
import 'reactflow/dist/style.css';

interface MBSETool {
  id: number;
  name: string;
  type: string;
  description?: string;
  use_case?: string;
}

interface MBSEToolFlow {
  id: number;
  project_id: string;
  source_tool_id: number;
  target_tool_id: number;
  flow_data?: any;
  updated_at?: string;
}

interface MBSEToolFlowEditorProps {
  projectId: string;
}

export default function MBSEToolFlowEditor({ projectId }: MBSEToolFlowEditorProps) {
  const [tools, setTools] = useState<MBSETool[]>([]);
  const [flows, setFlows] = useState<MBSEToolFlow[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [newTool, setNewTool] = useState({ name: '', type: '', description: '', use_case: '' });
  const [loading, setLoading] = useState(false);

  // Fetch tools and flows
  useEffect(() => {
    setLoading(true);
    fetch('/api/mbse/tools')
      .then(res => res.json())
      .then(setTools);
    fetch(`/api/mbse/flows?project_id=${projectId}`)
      .then(res => res.json())
      .then(setFlows)
      .finally(() => setLoading(false));
  }, [projectId]);

  // Map tools and flows to nodes and edges for reactflow
  useEffect(() => {
    setNodes(
      tools.map(tool => ({
        id: tool.id.toString(),
        data: { label: tool.name },
        position: { x: Math.random() * 400, y: Math.random() * 400 },
      }))
    );
    setEdges(
      flows.map(flow => ({
        id: flow.id.toString(),
        source: flow.source_tool_id.toString(),
        target: flow.target_tool_id.toString(),
        label: flow.flow_data?.label || '',
      }))
    );
  }, [tools, flows]);

  // Add new tool
  const handleAddTool = async () => {
    if (!newTool.name || !newTool.type) return;
    setLoading(true);
    const res = await fetch('/api/mbse/tools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTool),
    });
    if (res.ok) {
      const tool = await res.json();
      setTools(prev => [...prev, tool]);
      setNewTool({ name: '', type: '', description: '', use_case: '' });
    }
    setLoading(false);
  };

  // Add new flow (edge)
  const onConnect = useCallback(async (params: Edge | Connection) => {
    if (!params.source || !params.target) return;
    setLoading(true);
    const res = await fetch('/api/mbse/flows', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project_id: projectId,
        source_tool_id: Number(params.source),
        target_tool_id: Number(params.target),
        flow_data: {},
      }),
    });
    if (res.ok) {
      const flow = await res.json();
      setFlows(prev => [...prev, flow]);
    }
    setLoading(false);
  }, [projectId]);

  // Delete tool
  const handleDeleteTool = async (toolId: number) => {
    setLoading(true);
    await fetch(`/api/mbse/tools/${toolId}`, { method: 'DELETE' });
    setTools(prev => prev.filter(t => t.id !== toolId));
    setFlows(prev => prev.filter(f => f.source_tool_id !== toolId && f.target_tool_id !== toolId));
    setLoading(false);
  };

  // Delete flow
  const handleDeleteFlow = async (flowId: number) => {
    setLoading(true);
    await fetch(`/api/mbse/flows/${flowId}`, { method: 'DELETE' });
    setFlows(prev => prev.filter(f => f.id !== flowId));
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-bold mb-4">MBSE Tool Flow Editor</h2>
      <div className="mb-4 flex gap-2">
        <input
          className="border p-2 rounded"
          placeholder="Tool Name"
          value={newTool.name}
          onChange={e => setNewTool({ ...newTool, name: e.target.value })}
        />
        <input
          className="border p-2 rounded"
          placeholder="Type"
          value={newTool.type}
          onChange={e => setNewTool({ ...newTool, type: e.target.value })}
        />
        <input
          className="border p-2 rounded"
          placeholder="Use Case"
          value={newTool.use_case}
          onChange={e => setNewTool({ ...newTool, use_case: e.target.value })}
        />
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={handleAddTool}
          disabled={loading}
        >
          Add Tool
        </button>
      </div>
      <div style={{ height: 400, background: '#f3f4f6', borderRadius: 8 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onConnect={onConnect}
          fitView
        >
          <MiniMap />
          <Controls />
          <Background color="#aaa" gap={16} />
        </ReactFlow>
      </div>
      <div className="mt-4">
        <h3 className="font-semibold mb-2">Tools</h3>
        <ul>
          {tools.map(tool => (
            <li key={tool.id} className="flex items-center gap-2 mb-1">
              <span>{tool.name} ({tool.type})</span>
              <button className="text-red-500 ml-2" onClick={() => handleDeleteTool(tool.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4">
        <h3 className="font-semibold mb-2">Flows</h3>
        <ul>
          {flows.map(flow => (
            <li key={flow.id} className="flex items-center gap-2 mb-1">
              <span>
                {tools.find(t => t.id === flow.source_tool_id)?.name} → {tools.find(t => t.id === flow.target_tool_id)?.name}
              </span>
              <button className="text-red-500 ml-2" onClick={() => handleDeleteFlow(flow.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
} 