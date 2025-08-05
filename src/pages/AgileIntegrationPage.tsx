import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Filter, 
  Search, 
  MoreHorizontal, 
  User, 
  Clock, 
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Play,
  Pause,
  Flag,
  Calendar,
  BarChart3
} from 'lucide-react';
import ReactFlow, { MiniMap, Controls, Background, applyNodeChanges, applyEdgeChanges, Edge, Node } from 'reactflow';
import 'reactflow/dist/style.css';
import { useCallback } from 'react';

interface Task {
  id: string;
  key: string;
  title: string;
  description: string;
  type: 'Story' | 'Task' | 'Bug' | 'Epic';
  priority: 'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest';
  assignee: string;
  reporter: string;
  created: string;
  updated: string;
  storyPoints?: number;
  comments: number;
  attachments: number;
  tags: string[];
  status: string;
}

const API_URL = '/api/kanban/tasks';

const columns = [
  { id: 'backlog', title: 'Backlog', color: 'bg-gray-100', count: 0 },
  { id: 'inprogress', title: 'In Progress', color: 'bg-blue-100', count: 0 },
  { id: 'review', title: 'Review', color: 'bg-yellow-100', count: 0 },
  { id: 'done', title: 'Done', color: 'bg-green-100', count: 0 }
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'Highest': return 'bg-red-500';
    case 'High': return 'bg-orange-500';
    case 'Medium': return 'bg-yellow-500';
    case 'Low': return 'bg-blue-500';
    case 'Lowest': return 'bg-gray-500';
    default: return 'bg-gray-500';
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'Story': return '📖';
    case 'Task': return '📋';
    case 'Bug': return '🐛';
    case 'Epic': return '📚';
    default: return '📄';
  }
};

const initialNodes: Node[] = [
  { id: '1', type: 'input', data: { label: 'IBM DOORS' }, position: { x: 0, y: 50 } },
  { id: '2', data: { label: 'Cameo Systems Modeler' }, position: { x: 250, y: 0 } },
  { id: '3', data: { label: 'Simulink' }, position: { x: 250, y: 150 } },
  { id: '4', type: 'output', data: { label: 'Omniverse' }, position: { x: 500, y: 75 } },
];
const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e2-3', source: '2', target: '3', animated: true },
  { id: 'e3-4', source: '3', target: '4', animated: true },
];

const AgileIntegrationPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('All');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes] = React.useState<Node[]>(initialNodes);
  const [edges, setEdges] = React.useState<Edge[]>(initialEdges);

  // Add modal state and handlers
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const openCreateModal = () => {
    setEditingTask(null);
    setShowModal(true);
  };
  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);

  const handleSaveTask = async (task: Partial<Task>) => {
    if (editingTask) {
      await updateTask(editingTask.id, task);
    } else {
      await createTask(task as Omit<Task, 'id'>);
    }
    setShowModal(false);
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
  };

  const onNodesChange = useCallback(
    (changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes: any) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  // Fetch tasks from backend
  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        setTasks(data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load tasks');
        setLoading(false);
      });
  }, []);

  // Create a new task
  const createTask = async (task: Omit<Task, 'id'>) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    if (res.ok) {
      const newTask = await res.json();
      setTasks(prev => [...prev, newTask]);
    }
  };

  // Update a task
  const updateTask = async (id: string, updates: Partial<Task>) => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updates, id })
    });
    if (res.ok) {
      const updated = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
    }
  };

  // Delete a task
  const deleteTask = async (id: string) => {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  // Calculate column counts
  columns.forEach(col => {
    col.count = tasks.filter(task => task.status.toLowerCase().replace(' ', '') === col.id).length;
  });

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.assignee.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTasksForColumn = (columnId: string) => {
    return filteredTasks.filter(task => 
      task.status.toLowerCase().replace(' ', '') === columnId
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Tool Integration Flow Editor */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-foundry-100 mb-4">Tool Integration Flow</h2>
          <div style={{ height: 300, background: '#181c2a', borderRadius: 8, border: '1px solid #222' }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              fitView
            >
              <MiniMap />
              <Controls />
              <Background color="#222" gap={16} />
            </ReactFlow>
          </div>
        </div>
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Bradley Digital Testbed</h1>
              <p className="text-sm text-gray-500">Agile Board • 7 issues</p>
            </div>
            <div className="flex items-center space-x-3">
              <button className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                <BarChart3 size={16} className="mr-2" />
                Reports
              </button>
              <button className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700" onClick={openCreateModal}>
                <Plus size={16} className="mr-2" />
                Create
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center space-x-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search issues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <select
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="All">All Assignees</option>
              <option value="John Smith">John Smith</option>
              <option value="Mike Chen">Mike Chen</option>
              <option value="Lisa Wang">Lisa Wang</option>
              <option value="David Kim">David Kim</option>
              <option value="Alex Rodriguez">Alex Rodriguez</option>
              <option value="Emma Wilson">Emma Wilson</option>
              <option value="Sarah Johnson">Sarah Johnson</option>
            </select>
            <button className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
              <Filter size={16} className="mr-2" />
              Filters
            </button>
          </div>
        </div>

        {/* Board */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {columns.map(col => (
              <div key={col.id} className="bg-gray-100 rounded-lg p-4 min-h-[600px]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">{col.title}</h2>
                  <span className="bg-gray-200 text-gray-700 text-sm font-medium px-2 py-1 rounded-full">
                    {col.count}
                  </span>
                </div>
                <div className="space-y-3">
                  {getTasksForColumn(col.id).map(task => (
                    <div key={task.id} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{getTypeIcon(task.type)}</span>
                          <span className="text-sm font-medium text-blue-600">{task.key}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                          <button className="text-gray-400 hover:text-gray-600" onClick={() => openEditModal(task)}>
                            <MoreHorizontal size={14} />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-medium text-gray-900 mb-2 text-sm">{task.title}</h3>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                            <User size={12} className="text-gray-600" />
                          </div>
                          <span className="text-xs text-gray-600">{task.assignee}</span>
                        </div>
                        {task.storyPoints && (
                          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                            {task.storyPoints} SP
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-3">
                          {task.comments > 0 && (
                            <div className="flex items-center">
                              <MessageSquare size={12} className="mr-1" />
                              {task.comments}
                            </div>
                          )}
                          {task.attachments > 0 && (
                            <div className="flex items-center">
                              <span className="mr-1">📎</span>
                              {task.attachments}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center">
                          <Clock size={12} className="mr-1" />
                          {task.updated}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {task.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                            {tag}
                          </span>
                        ))}
                        {task.tags.length > 2 && (
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                            +{task.tags.length - 2}
                          </span>
                        )}
                      </div>
                      <button className="text-red-500 hover:text-red-700 ml-2" onClick={() => handleDeleteTask(task.id)}>
                        Delete
                      </button>
                    </div>
                  ))}
                  <button className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:text-gray-700 hover:border-gray-400 transition-colors">
                    <Plus size={16} className="mx-auto" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {showModal && (
        <TaskModal
          task={editingTask}
          onSave={handleSaveTask}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default AgileIntegrationPage; 

function TaskModal({ task, onSave, onClose }: { task: Task | null, onSave: (task: Partial<Task>) => void, onClose: () => void }) {
  const [form, setForm] = useState<Partial<Task>>(task || {
    title: '', description: '', type: 'Task', priority: 'Medium', assignee: '', reporter: '', created: '', updated: '', storyPoints: 0, comments: 0, attachments: 0, tags: [], status: 'Backlog'
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <form className="bg-white rounded-lg p-6 w-full max-w-md" onSubmit={handleSubmit}>
        <h2 className="text-lg font-bold mb-4">{task ? 'Edit Task' : 'Create Task'}</h2>
        <input name="title" value={form.title} onChange={handleChange} placeholder="Title" className="w-full mb-2 p-2 border rounded" required />
        <input name="description" value={form.description} onChange={handleChange} placeholder="Description" className="w-full mb-2 p-2 border rounded" />
        <select name="type" value={form.type} onChange={handleChange} className="w-full mb-2 p-2 border rounded">
          <option value="Story">Story</option>
          <option value="Task">Task</option>
          <option value="Bug">Bug</option>
          <option value="Epic">Epic</option>
        </select>
        <select name="priority" value={form.priority} onChange={handleChange} className="w-full mb-2 p-2 border rounded">
          <option value="Highest">Highest</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
          <option value="Lowest">Lowest</option>
        </select>
        <input name="assignee" value={form.assignee} onChange={handleChange} placeholder="Assignee" className="w-full mb-2 p-2 border rounded" />
        <input name="reporter" value={form.reporter} onChange={handleChange} placeholder="Reporter" className="w-full mb-2 p-2 border rounded" />
        <select name="status" value={form.status} onChange={handleChange} className="w-full mb-2 p-2 border rounded">
          <option value="Backlog">Backlog</option>
          <option value="In Progress">In Progress</option>
          <option value="Review">Review</option>
          <option value="Done">Done</option>
        </select>
        <div className="flex justify-end space-x-2 mt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
        </div>
      </form>
    </div>
  );
} 