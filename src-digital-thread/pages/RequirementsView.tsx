import React, { useEffect, useState } from 'react'
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext'
import { mockProject } from '../data/mockData'
import { Requirement } from '../types/mbse'
import { Search, Filter, ExternalLink, Tag, User, Calendar, CheckCircle, Clock, AlertCircle } from 'lucide-react'

export default function RequirementsView() {
  const { state, dispatch } = useDigitalTestbed()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  useEffect(() => {
    if (!state.currentProject) {
      dispatch({ type: 'SET_PROJECT', payload: mockProject })
    }
  }, [state.currentProject, dispatch])

  if (!state.currentProject) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foundry-400">Loading project...</div>
      </div>
    )
  }

  // --- Integrated Pipeline Overview Section ---
  const pipelineCards = [
    {
      title: 'IsaacSim Simulation Engine',
      status: 'Connected',
      icon: <CheckCircle className="text-green-400" size={20} />,
      lastSync: '2 minutes ago',
      dataPoints: 15420,
    },
    {
      title: 'Telemetry Data Stream',
      status: 'Connected',
      icon: <CheckCircle className="text-green-400" size={20} />,
      lastSync: '30 seconds ago',
      dataPoints: 8920,
    },
    {
      title: 'SysML Requirements',
      status: 'Connected',
      icon: <CheckCircle className="text-green-400" size={20} />,
      lastSync: '5 minutes ago',
      dataPoints: 156,
    },
    {
      title: 'Digital Testbed API',
      status: 'Connected',
      icon: <CheckCircle className="text-green-400" size={20} />,
      lastSync: '1 minute ago',
      dataPoints: 2340,
    },
    {
      title: 'FACE Standards Compliance',
      status: 'Pending',
      icon: <Clock className="text-yellow-400" size={20} />,
      lastSync: 'Never',
      dataPoints: 0,
    },
  ];

  const filteredRequirements = state.currentProject.requirements.filter(req => {
    const matchesSearch = req.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         req.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         req.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter
    const matchesType = typeFilter === 'all' || req.type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'draft': 'status-info',
      'review': 'status-warning',
      'approved': 'status-success',
      'implemented': 'status-success',
      'verified': 'status-success'
    }
    return statusConfig[status as keyof typeof statusConfig] || 'status-info'
  }

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      'low': 'bg-foundry-700 text-foundry-300',
      'medium': 'bg-warning-600/20 text-warning-400',
      'high': 'bg-error-600/20 text-error-400',
      'critical': 'bg-error-600 text-error-100'
    }
    return priorityConfig[priority as keyof typeof priorityConfig] || 'bg-foundry-700 text-foundry-300'
  }

  return (
    <div className="space-y-6">
      {/* Integrated Pipeline Overview */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold text-foundry-100 mb-2">Integrated Pipeline Overview</h2>
        <p className="text-foundry-400 mb-4">
          This digital engineering pipeline integrates requirements management, system modeling, simulation, telemetry, validation, and deployment. The current state below summarizes which systems are connected and the latest data flowing through the pipeline.
        </p>
        <div className="flex flex-wrap gap-4">
          {pipelineCards.map(card => (
            <div key={card.title} className="bg-foundry-900 border border-foundry-800 rounded-lg p-4 flex-1 min-w-[220px] max-w-xs">
              <div className="flex items-center gap-2 mb-2">
                {card.icon}
                <span className="font-semibold text-foundry-100">{card.title}</span>
              </div>
              <div className={`text-sm font-bold ${card.status === 'Connected' ? 'text-green-400' : card.status === 'Pending' ? 'text-yellow-400' : 'text-red-400'}`}>{card.status}</div>
              <div className="text-xs text-foundry-400 mt-1">Last sync: {card.lastSync}</div>
              <div className="text-xs text-foundry-400">Data points: {card.dataPoints.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Requirements Management</h1>
          <p className="text-foundry-400 mt-1">
            Manage and trace system requirements throughout the development lifecycle
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-foundry-400">
            {filteredRequirements.length} of {state.currentProject.requirements.length} requirements
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foundry-400" />
              <input
                type="text"
                placeholder="Search requirements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10 w-full"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="review">Review</option>
              <option value="approved">Approved</option>
              <option value="implemented">Implemented</option>
              <option value="verified">Verified</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="functional">Functional</option>
              <option value="non-functional">Non-Functional</option>
              <option value="interface">Interface</option>
              <option value="constraint">Constraint</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-4">
        {filteredRequirements.map((requirement) => (
          <div key={requirement.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-foundry-100">{requirement.id}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(requirement.status)}`}>
                    {requirement.status.toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(requirement.priority)}`}>
                    {requirement.priority.toUpperCase()}
                  </span>
                </div>
                <h4 className="text-md font-medium text-foundry-200 mb-2">{requirement.title}</h4>
                <p className="text-foundry-400 text-sm mb-3">{requirement.description}</p>
                
                {/* Tags */}
                {requirement.tags.length > 0 && (
                  <div className="flex items-center space-x-2 mb-3">
                    <Tag size={14} className="text-foundry-500" />
                    <div className="flex space-x-1">
                      {requirement.tags.map((tag) => (
                        <span key={tag} className="px-2 py-1 bg-foundry-800 text-foundry-300 text-xs rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Metadata */}
                <div className="flex items-center space-x-6 text-xs text-foundry-500">
                  <div className="flex items-center space-x-1">
                    <User size={12} />
                    <span>{requirement.owner}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar size={12} />
                    <span>Modified: {new Date(requirement.modified).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>Source: {requirement.source}</span>
                  </div>
                </div>
              </div>
              
              <button className="text-accent-400 hover:text-accent-300">
                <ExternalLink size={16} />
              </button>
            </div>

            {/* Traceability */}
            <div className="border-t border-foundry-800 pt-3">
              <h5 className="text-sm font-medium text-foundry-300 mb-2">Traceability</h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-foundry-500">Components:</span>
                  <div className="text-foundry-300 mt-1">
                    {requirement.traceability.components.length > 0 
                      ? requirement.traceability.components.join(', ')
                      : 'None'
                    }
                  </div>
                </div>
                <div>
                  <span className="text-foundry-500">Tests:</span>
                  <div className="text-foundry-300 mt-1">
                    {requirement.traceability.tests.length > 0 
                      ? requirement.traceability.tests.join(', ')
                      : 'None'
                    }
                  </div>
                </div>
                <div>
                  <span className="text-foundry-500">Parent Reqs:</span>
                  <div className="text-foundry-300 mt-1">
                    {requirement.traceability.parent.length > 0 
                      ? requirement.traceability.parent.join(', ')
                      : 'None'
                    }
                  </div>
                </div>
                <div>
                  <span className="text-foundry-500">Child Reqs:</span>
                  <div className="text-foundry-300 mt-1">
                    {requirement.traceability.children.length > 0 
                      ? requirement.traceability.children.join(', ')
                      : 'None'
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredRequirements.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-foundry-400">
            <Search size={48} className="mx-auto mb-4 opacity-50" />
            <p>No requirements found matching your criteria</p>
          </div>
        </div>
      )}
    </div>
  )
} 