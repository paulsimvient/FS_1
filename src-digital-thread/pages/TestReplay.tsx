import React from 'react'
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Settings, 
  Copy, 
  Edit, 
  Trash2, 
  Download, 
  Upload, 
  Share, 
  Filter, 
  Search, 
  Eye, 
  BarChart3, 
  GitBranch, 
  Layers, 
  Clock, 
  Calendar, 
  Users, 
  Target, 
  AlertTriangle, 
  CheckCircle, 
  X, 
  Plus, 
  Minus,
  Shuffle,
  Repeat,
  Zap
} from 'lucide-react'

interface TestCampaign {
  id: string
  name: string
  description: string
  status: 'draft' | 'running' | 'completed' | 'paused'
  tests: TestVariant[]
  iterations: number
  randomization: boolean
  createdAt: string
  updatedAt: string
}

interface TestVariant {
  id: string
  name: string
  description: string
  baseTestId: string
  modifications: TestModification[]
  results: TestResult[]
}

interface TestModification {
  id: string
  type: 'parameter' | 'environment' | 'stressor' | 'threat'
  parameter: string
  value: any
  description: string
}

interface TestResult {
  id: string
  variantId: string
  iteration: number
  status: 'completed' | 'failed' | 'running'
  score: number
  duration: number
  startTime: string
  endTime: string
  metrics: Record<string, number>
  events: string[]
}

const mockCampaigns: TestCampaign[] = [
  {
    id: 'campaign-001',
    name: 'Urban Mobility Trials',
    description: 'Comprehensive testing of mobility systems in urban environments',
    status: 'running',
    tests: [
      {
        id: 'variant-001',
        name: 'Baseline Configuration',
        description: 'Standard mobility configuration',
        baseTestId: 'test-001',
        modifications: [],
        results: [
          {
            id: 'result-001',
            variantId: 'variant-001',
            iteration: 1,
            status: 'completed',
            score: 87,
            duration: 1800,
            startTime: '2024-01-15T14:00:00Z',
            endTime: '2024-01-15T14:30:00Z',
            metrics: { mobility: 92, stability: 88, efficiency: 85 },
            events: ['Urban navigation successful', 'Obstacle avoidance: 15 instances']
          }
        ]
      },
      {
        id: 'variant-002',
        name: 'Enhanced Suspension',
        description: 'XM30 with upgraded suspension system',
        baseTestId: 'test-001',
        modifications: [
          {
            id: 'mod-001',
            type: 'parameter',
            parameter: 'suspension_stiffness',
            value: 0.8,
            description: 'Reduced suspension stiffness for urban terrain'
          }
        ],
        results: [
          {
            id: 'result-002',
            variantId: 'variant-002',
            iteration: 1,
            status: 'completed',
            score: 91,
            duration: 1800,
            startTime: '2024-01-15T14:30:00Z',
            endTime: '2024-01-15T15:00:00Z',
            metrics: { mobility: 95, stability: 93, efficiency: 89 },
            events: ['Enhanced stability observed', 'Reduced vibration feedback']
          }
        ]
      }
    ],
    iterations: 3,
    randomization: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z'
  },
  {
    id: 'campaign-002',
    name: 'Arctic Operations',
    description: 'Testing mobility systems in extreme cold conditions',
    status: 'draft',
    tests: [
      {
        id: 'variant-003',
        name: 'Standard Cold Weather',
        description: 'Baseline cold weather configuration',
        baseTestId: 'test-002',
        modifications: [],
        results: []
      },
      {
        id: 'variant-004',
        name: 'Enhanced Thermal Management',
        description: 'Upgraded thermal management for extreme cold',
        baseTestId: 'test-002',
        modifications: [
          {
            id: 'mod-002',
            type: 'parameter',
            parameter: 'thermal_management',
            value: 'enhanced',
            description: 'Enhanced thermal management system'
          }
        ],
        results: []
      }
    ],
    iterations: 5,
    randomization: false,
    createdAt: '2024-01-15T11:00:00Z',
    updatedAt: '2024-01-15T11:00:00Z'
  }
]

export default function TestReplay() {
  const [campaigns, setCampaigns] = React.useState<TestCampaign[]>(mockCampaigns)
  const [selectedCampaign, setSelectedCampaign] = React.useState<TestCampaign | null>(null)
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [searchTerm, setSearchTerm] = React.useState('')
  const [filterStatus, setFilterStatus] = React.useState<string>('all')

  const handleCreateCampaign = () => {
    setShowCreateModal(true)
  }

  const handleDuplicateCampaign = (campaign: TestCampaign) => {
    const newCampaign: TestCampaign = {
      ...campaign,
      id: `campaign-${Date.now()}`,
      name: `${campaign.name} (Copy)`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tests: campaign.tests.map(test => ({
        ...test,
        id: `variant-${Date.now()}-${Math.random()}`,
        results: []
      }))
    }
    setCampaigns(prev => [newCampaign, ...prev])
  }

  const handleDeleteCampaign = (campaignId: string) => {
    setCampaigns(prev => prev.filter(c => c.id !== campaignId))
    if (selectedCampaign?.id === campaignId) {
      setSelectedCampaign(null)
    }
  }

  const handleRunCampaign = (campaign: TestCampaign) => {
    setCampaigns(prev => prev.map(c => 
      c.id === campaign.id ? { ...c, status: 'running' as const } : c
    ))
  }

  const handlePauseCampaign = (campaign: TestCampaign) => {
    setCampaigns(prev => prev.map(c => 
      c.id === campaign.id ? { ...c, status: 'paused' as const } : c
    ))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-success-500'
      case 'completed': return 'text-accent-500'
      case 'paused': return 'text-warning-500'
      case 'draft': return 'text-foundry-400'
      default: return 'text-foundry-400'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <Play className="w-4 h-4" />
      case 'completed': return <CheckCircle className="w-4 h-4" />
      case 'paused': return <Pause className="w-4 h-4" />
      case 'draft': return <Edit className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         campaign.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || campaign.status === filterStatus
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foundry-100">Test Replay & Iteration</h1>
          <p className="text-foundry-400">Replay, iterate, and chain tests into campaigns</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCreateCampaign}
            className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Campaign
          </button>
          <button className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-foundry-100">Test Campaigns</h3>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-foundry-400" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-foundry-800 border border-foundry-700 rounded px-3 py-1 text-foundry-100 text-sm"
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-foundry-800 border border-foundry-700 rounded px-3 py-1 text-foundry-100 text-sm"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="running">Running</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Campaigns List */}
        <div className="space-y-4">
          {filteredCampaigns.map((campaign) => (
            <div key={campaign.id} className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded ${getStatusColor(campaign.status)}`}>
                    {getStatusIcon(campaign.status)}
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-foundry-100">{campaign.name}</h4>
                    <p className="text-sm text-foundry-400">{campaign.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <div className="text-sm text-foundry-400">
                      {campaign.tests.length} variants • {campaign.iterations} iterations
                    </div>
                    <div className="text-xs text-foundry-500">
                      {new Date(campaign.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    {campaign.status === 'draft' && (
                      <button
                        onClick={() => handleRunCampaign(campaign)}
                        className="p-2 bg-success-600 text-white rounded hover:bg-success-700"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                    )}
                    
                    {campaign.status === 'running' && (
                      <button
                        onClick={() => handlePauseCampaign(campaign)}
                        className="p-2 bg-warning-600 text-white rounded hover:bg-warning-700"
                      >
                        <Pause className="w-4 h-4" />
                      </button>
                    )}
                    
                    <button
                      onClick={() => setSelectedCampaign(campaign)}
                      className="p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDuplicateCampaign(campaign)}
                      className="p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      className="p-2 bg-error-600 text-white rounded hover:bg-error-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Campaign Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <GitBranch className="w-4 h-4 text-foundry-400" />
                  <span className="text-foundry-300">{campaign.tests.length} Variants</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Repeat className="w-4 h-4 text-foundry-400" />
                  <span className="text-foundry-300">{campaign.iterations} Iterations</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shuffle className="w-4 h-4 text-foundry-400" />
                  <span className="text-foundry-300">
                    {campaign.randomization ? 'Randomized' : 'Sequential'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-foundry-400" />
                  <span className="text-foundry-300">
                    {campaign.tests.reduce((acc, test) => acc + test.results.length, 0)} Results
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCampaigns.length === 0 && (
          <div className="text-center py-12">
            <GitBranch className="w-16 h-16 text-foundry-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foundry-100 mb-2">No Test Campaigns</h3>
            <p className="text-foundry-400">Create your first test campaign to get started</p>
          </div>
        )}
      </div>

      {/* Selected Campaign Details */}
      {selectedCampaign && (
        <div className="bg-foundry-900 border border-foundry-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-foundry-100">{selectedCampaign.name}</h2>
              <p className="text-foundry-400">{selectedCampaign.description}</p>
            </div>
            <button
              onClick={() => setSelectedCampaign(null)}
              className="p-2 text-foundry-400 hover:text-foundry-100 hover:bg-foundry-800 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Test Variants */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foundry-100">Test Variants</h3>
            {selectedCampaign.tests.map((variant) => (
              <div key={variant.id} className="bg-foundry-800 border border-foundry-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-foundry-100">{variant.name}</h4>
                    <p className="text-sm text-foundry-400">{variant.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 bg-accent-600 text-white rounded hover:bg-accent-700">
                      <Play className="w-4 h-4" />
                    </button>
                    <button className="p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Modifications */}
                {variant.modifications.length > 0 && (
                  <div className="mb-3">
                    <h5 className="text-sm font-medium text-foundry-300 mb-2">Modifications</h5>
                    <div className="space-y-1">
                      {variant.modifications.map((mod) => (
                        <div key={mod.id} className="flex items-center space-x-2 text-sm">
                          <Zap className="w-3 h-3 text-accent-400" />
                          <span className="text-foundry-300">{mod.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Results */}
                <div>
                  <h5 className="text-sm font-medium text-foundry-300 mb-2">Results</h5>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {variant.results.map((result) => (
                      <div key={result.id} className="p-2 bg-foundry-700 rounded text-center">
                        <div className="text-sm font-medium text-foundry-100">
                          Iteration {result.iteration}
                        </div>
                        <div className={`text-lg font-bold ${
                          result.score >= 90 ? 'text-success-500' :
                          result.score >= 70 ? 'text-warning-500' :
                          'text-error-500'
                        }`}>
                          {result.score}%
                        </div>
                        <div className="text-xs text-foundry-400">
                          {Math.floor(result.duration / 60)}m {result.duration % 60}s
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Campaign Actions */}
          <div className="mt-6 pt-6 border-t border-foundry-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button className="px-4 py-2 bg-accent-600 text-white rounded hover:bg-accent-700">
                  <Play className="w-4 h-4 mr-2" />
                  Run Campaign
                </button>
                <button className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </button>
                <button className="px-4 py-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
                  <Download className="w-4 h-4 mr-2" />
                  Export Results
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <button className="p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
                  <Settings className="w-4 h-4" />
                </button>
                <button className="p-2 bg-foundry-700 text-foundry-100 rounded hover:bg-foundry-600">
                  <Share className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 