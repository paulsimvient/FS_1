import { useEffect, useState } from 'react'
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext'
import { mockProject } from '../data/mockData'
import { TestCase } from '../types/mbse'
import { CheckSquare, Play, Clock, AlertTriangle, CheckCircle, XCircle, Search } from 'lucide-react'

export default function VerificationView() {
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

  const filteredTests = state.currentProject.testCases.filter(test => {
    const matchesSearch = test.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         test.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         test.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || test.status === statusFilter
    const matchesType = typeFilter === 'all' || test.type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle size={16} className="text-success-400" />
      case 'failed':
        return <XCircle size={16} className="text-error-400" />
      case 'running':
        return <Clock size={16} className="text-warning-400" />
      case 'blocked':
        return <AlertTriangle size={16} className="text-error-400" />
      default:
        return <CheckSquare size={16} className="text-foundry-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'draft': 'status-info',
      'ready': 'status-warning',
      'running': 'status-warning',
      'passed': 'status-success',
      'failed': 'status-error',
      'blocked': 'status-error'
    }
    return statusConfig[status as keyof typeof statusConfig] || 'status-info'
  }

  const testStats = {
    total: state.currentProject.testCases.length,
    passed: state.currentProject.testCases.filter(t => t.status === 'passed').length,
    failed: state.currentProject.testCases.filter(t => t.status === 'failed').length,
    running: state.currentProject.testCases.filter(t => t.status === 'running').length,
    blocked: state.currentProject.testCases.filter(t => t.status === 'blocked').length,
    ready: state.currentProject.testCases.filter(t => t.status === 'ready').length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Verification & Testing</h1>
          <p className="text-foundry-400 mt-1">
            Test cases, validation results, and traceability matrix
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-foundry-400">
            {filteredTests.length} of {state.currentProject.testCases.length} test cases
          </div>
        </div>
      </div>

      {/* Test Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="card text-center">
          <div className="text-2xl font-bold text-foundry-100">{testStats.total}</div>
          <div className="text-sm text-foundry-400">Total</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success-400">{testStats.passed}</div>
          <div className="text-sm text-foundry-400">Passed</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-error-400">{testStats.failed}</div>
          <div className="text-sm text-foundry-400">Failed</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-warning-400">{testStats.running}</div>
          <div className="text-sm text-foundry-400">Running</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-error-400">{testStats.blocked}</div>
          <div className="text-sm text-foundry-400">Blocked</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-accent-400">{testStats.ready}</div>
          <div className="text-sm text-foundry-400">Ready</div>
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
                placeholder="Search test cases..."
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
              <option value="ready">Ready</option>
              <option value="running">Running</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
              <option value="blocked">Blocked</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="unit">Unit</option>
              <option value="integration">Integration</option>
              <option value="system">System</option>
              <option value="acceptance">Acceptance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Test Cases List */}
      <div className="space-y-4">
        {filteredTests.map((test) => (
          <div key={test.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  {getStatusIcon(test.status)}
                  <h3 className="text-lg font-semibold text-foundry-100">{test.id}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(test.status)}`}>
                    {test.status.toUpperCase()}
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-foundry-700 text-foundry-300">
                    {test.type.toUpperCase()}
                  </span>
                </div>
                <h4 className="text-md font-medium text-foundry-200 mb-2">{test.name}</h4>
                <p className="text-foundry-400 text-sm mb-3">{test.description}</p>
                
                {/* Test Results */}
                {test.results && test.results.length > 0 && (
                  <div className="bg-foundry-800 rounded-md p-3 mb-3">
                    <h5 className="text-sm font-medium text-foundry-300 mb-2">Latest Results</h5>
                    {test.results.slice(-3).map((result) => (
                      <div key={result.id} className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(result.status)}
                          <span className="text-foundry-300">{result.status}</span>
                        </div>
                        <div className="flex items-center space-x-4 text-foundry-500">
                          <span>{result.duration}ms</span>
                          <span>{new Date(result.timestamp).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Traceability */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-foundry-500">Requirements:</span>
                    <div className="text-foundry-300 mt-1">
                      {test.requirements.length > 0 
                        ? test.requirements.join(', ')
                        : 'None'
                      }
                    </div>
                  </div>
                  <div>
                    <span className="text-foundry-500">Components:</span>
                    <div className="text-foundry-300 mt-1">
                      {test.components.length > 0 
                        ? test.components.join(', ')
                        : 'None'
                      }
                    </div>
                  </div>
                  <div>
                    <span className="text-foundry-500">Artifacts:</span>
                    <div className="text-foundry-300 mt-1">
                      {test.artifacts.length > 0 
                        ? test.artifacts.join(', ')
                        : 'None'
                      }
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2">
                {test.status === 'ready' && (
                  <button className="btn-primary flex items-center space-x-2">
                    <Play size={16} />
                    <span>Run</span>
                  </button>
                )}
                <button className="btn-secondary flex items-center space-x-2">
                  <CheckSquare size={16} />
                  <span>View</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTests.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-foundry-400">
            <CheckSquare size={48} className="mx-auto mb-4 opacity-50" />
            <p>No test cases found matching your criteria</p>
          </div>
        </div>
      )}

      {/* Traceability Matrix */}
      <div className="card">
        <h2 className="text-lg font-semibold text-foundry-100 mb-4">Traceability Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-foundry-800">
                <th className="text-left py-2 text-foundry-300">Requirement</th>
                <th className="text-left py-2 text-foundry-300">Components</th>
                <th className="text-left py-2 text-foundry-300">Tests</th>
                <th className="text-left py-2 text-foundry-300">Coverage</th>
                <th className="text-left py-2 text-foundry-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {state.currentProject?.requirements.slice(0, 5).map((req) => {
                const relatedTests = state.currentProject?.testCases.filter(test => 
                  test.requirements.includes(req.id)
                ) || []
                const coverage = relatedTests.length > 0 ? Math.round((relatedTests.filter(t => t.status === 'passed').length / relatedTests.length) * 100) : 0
                const status = coverage === 100 ? 'complete' : coverage > 0 ? 'partial' : 'missing'
                
                return (
                  <tr key={req.id} className="border-b border-foundry-800">
                    <td className="py-2 text-foundry-100">{req.id}</td>
                    <td className="py-2 text-foundry-400">
                      {req.traceability.components.join(', ') || 'None'}
                    </td>
                    <td className="py-2 text-foundry-400">
                      {relatedTests.map(t => t.id).join(', ') || 'None'}
                    </td>
                    <td className="py-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-foundry-800 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              coverage === 100 ? 'bg-success-500' : 
                              coverage > 50 ? 'bg-warning-500' : 'bg-error-500'
                            }`}
                            style={{ width: `${coverage}%` }}
                          ></div>
                        </div>
                        <span className="text-foundry-400">{coverage}%</span>
                      </div>
                    </td>
                    <td className="py-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                        status === 'complete' ? 'status-success' :
                        status === 'partial' ? 'status-warning' : 'status-error'
                      }`}>
                        {status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
} 