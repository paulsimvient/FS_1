import React, { useState, useEffect } from 'react'
import {
  FileText,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Download,
  Upload,
  Search,
  Filter,
  RefreshCw,
  Settings,
  BarChart3,
  Shield,
  Eye,
  Edit,
  Trash2,
  Plus,
  Save,
  Loader2,
  Clock,
  Users,
  Calendar,
  Hash,
  Percent,
  Target,
  Award
} from 'lucide-react'
import {
  ComplianceConfig,
  ComplianceReport,
  ComplianceSection,
  ComplianceSummary,
  ValidationRule
} from '../../types/system-architecture'

interface CompliancePanelProps {
  className?: string
}

const CompliancePanel: React.FC<CompliancePanelProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'reports' | 'validation' | 'standards'>('overview')
  const [selectedReport, setSelectedReport] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  // Mock data
  const mockComplianceConfig: ComplianceConfig = {
    standard: 'DO-178C',
    outputFormat: 'xml',
    templatePath: '/templates/do178c_template.xml',
    validationRules: [
      {
        id: 'req-001',
        name: 'Requirement Coverage',
        description: 'All requirements must have associated test cases',
        type: 'requirement',
        condition: 'coverage >= 100%',
        severity: 'error'
      },
      {
        id: 'test-001',
        name: 'Test Execution',
        description: 'All test cases must be executed',
        type: 'test',
        condition: 'execution_rate >= 100%',
        severity: 'error'
      },
      {
        id: 'perf-001',
        name: 'Performance Criteria',
        description: 'System must meet performance requirements',
        type: 'performance',
        condition: 'response_time <= 100ms',
        severity: 'warning'
      }
    ]
  }

  const mockComplianceReports: ComplianceReport[] = [
    {
      id: 'report-001',
      name: 'XM30 System Qualification Report',
      standard: 'DO-178C',
      generatedAt: '2024-01-15T10:00:00Z',
      status: 'approved',
      sections: [
        {
          id: 'sec-001',
          title: 'Requirements Traceability',
          type: 'requirements',
          content: {
            totalRequirements: 245,
            coveredRequirements: 245,
            coveragePercentage: 100,
            missingRequirements: 0
          },
          status: 'pass'
        },
        {
          id: 'sec-002',
          title: 'Test Coverage Analysis',
          type: 'tests',
          content: {
            totalTests: 156,
            executedTests: 156,
            passedTests: 152,
            failedTests: 4,
            executionRate: 100
          },
          status: 'pass'
        },
        {
          id: 'sec-003',
          title: 'Performance Validation',
          type: 'performance',
          content: {
            responseTime: 85,
            throughput: 1200,
            latency: 45,
            availability: 99.8
          },
          status: 'pass'
        }
      ],
      summary: {
        totalRequirements: 245,
        coveredRequirements: 245,
        totalTests: 156,
        passedTests: 152,
        coveragePercentage: 100,
        criticalIssues: 0,
        warnings: 2
      }
    },
    {
      id: 'report-002',
      name: 'Bradley Safety Analysis Report',
      standard: 'DO-330',
      generatedAt: '2024-01-14T15:30:00Z',
      status: 'review',
      sections: [
        {
          id: 'sec-004',
          title: 'Safety Requirements',
          type: 'safety',
          content: {
            safetyLevel: 'ASIL-D',
            safetyRequirements: 89,
            verifiedRequirements: 87,
            verificationRate: 97.8
          },
          status: 'warning'
        }
      ],
      summary: {
        totalRequirements: 89,
        coveredRequirements: 87,
        totalTests: 67,
        passedTests: 65,
        coveragePercentage: 97.8,
        criticalIssues: 0,
        warnings: 1
      }
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-500'
      case 'review':
        return 'text-yellow-500'
      case 'rejected':
        return 'text-red-500'
      case 'draft':
        return 'text-gray-500'
      default:
        return 'text-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />
      case 'review':
        return <AlertTriangle className="w-4 h-4" />
      case 'rejected':
        return <XCircle className="w-4 h-4" />
      case 'draft':
        return <Clock className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getSectionStatusColor = (status: string) => {
    switch (status) {
      case 'pass':
        return 'text-green-500'
      case 'fail':
        return 'text-red-500'
      case 'warning':
        return 'text-yellow-500'
      case 'not_applicable':
        return 'text-gray-500'
      default:
        return 'text-gray-500'
    }
  }

  const getSectionStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="w-4 h-4" />
      case 'fail':
        return <XCircle className="w-4 h-4" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />
      case 'not_applicable':
        return <Clock className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const handleGenerateReport = () => {
    setIsGenerating(true)
    // Simulate report generation
    setTimeout(() => {
      setIsGenerating(false)
      // Add new report logic here
    }, 3000)
  }

  return (
    <div className={`bg-dashboard-panel border border-dashboard-border rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-dashboard-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Shield className="w-6 h-6 text-accent-400" />
            <div>
              <h2 className="text-lg font-semibold text-dashboard-text">Compliance & Reporting</h2>
              <p className="text-sm text-dashboard-text-secondary">
                Standard: {mockComplianceConfig.standard} | Format: {mockComplianceConfig.outputFormat.toUpperCase()}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="flex items-center space-x-1 px-3 py-1 bg-accent-500 text-white rounded-md text-sm font-medium hover:bg-accent-600 disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>{isGenerating ? 'Generating...' : 'New Report'}</span>
            </button>
            <button className="flex items-center space-x-1 px-3 py-1 bg-dashboard-border text-dashboard-text rounded-md text-sm font-medium hover:bg-dashboard-border/80">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dashboard-border">
        {[
          { id: 'overview', name: 'Overview', icon: BarChart3 },
          { id: 'reports', name: 'Reports', icon: FileText },
          { id: 'validation', name: 'Validation', icon: CheckCircle },
          { id: 'standards', name: 'Standards', icon: Shield }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-accent-400 border-b-2 border-accent-400'
                : 'text-dashboard-text-secondary hover:text-dashboard-text'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Compliance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-dashboard-bg border border-dashboard-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-dashboard-text-secondary">Total Reports</p>
                    <p className="text-2xl font-bold text-dashboard-text">{mockComplianceReports.length}</p>
                  </div>
                  <FileText className="w-8 h-8 text-accent-400" />
                </div>
              </div>

              <div className="bg-dashboard-bg border border-dashboard-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-dashboard-text-secondary">Approved</p>
                    <p className="text-2xl font-bold text-green-500">
                      {mockComplianceReports.filter(r => r.status === 'approved').length}
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </div>

              <div className="bg-dashboard-bg border border-dashboard-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-dashboard-text-secondary">Under Review</p>
                    <p className="text-2xl font-bold text-yellow-500">
                      {mockComplianceReports.filter(r => r.status === 'review').length}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-yellow-500" />
                </div>
              </div>

              <div className="bg-dashboard-bg border border-dashboard-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-dashboard-text-secondary">Avg Coverage</p>
                    <p className="text-2xl font-bold text-dashboard-text">
                      {Math.round(mockComplianceReports.reduce((acc, r) => acc + r.summary.coveragePercentage, 0) / mockComplianceReports.length)}%
                    </p>
                  </div>
                  <Percent className="w-8 h-8 text-accent-400" />
                </div>
              </div>
            </div>

            {/* Recent Reports */}
            <div className="bg-dashboard-bg border border-dashboard-border rounded-lg p-4">
              <h3 className="text-md font-semibold text-dashboard-text mb-4">Recent Reports</h3>
              <div className="space-y-3">
                {mockComplianceReports.slice(0, 3).map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 border border-dashboard-border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`flex items-center space-x-1 ${getStatusColor(report.status)}`}>
                        {getStatusIcon(report.status)}
                        <span className="text-sm font-medium capitalize">{report.status}</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-dashboard-text">{report.name}</h4>
                        <p className="text-xs text-dashboard-text-secondary">
                          {report.standard} • {new Date(report.generatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-dashboard-text-secondary">
                        {report.summary.coveragePercentage}% coverage
                      </span>
                      <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-semibold text-dashboard-text">Compliance Reports</h3>
              <div className="flex items-center space-x-2">
                <select className="px-3 py-1 bg-dashboard-bg border border-dashboard-border rounded-md text-sm">
                  <option value="all">All Standards</option>
                  <option value="DO-178C">DO-178C</option>
                  <option value="DO-330">DO-330</option>
                  <option value="ISO-26262">ISO-26262</option>
                </select>
                <button className="flex items-center space-x-1 px-3 py-1 bg-dashboard-border text-dashboard-text rounded-md text-sm hover:bg-dashboard-border/80">
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>
            <div className="space-y-3">
              {mockComplianceReports.map((report) => (
                <div
                  key={report.id}
                  className={`p-4 border border-dashboard-border rounded-lg cursor-pointer transition-all duration-200 hover:border-accent-400 ${
                    selectedReport === report.id ? 'border-accent-500 bg-accent-50/10' : ''
                  }`}
                  onClick={() => setSelectedReport(selectedReport === report.id ? null : report.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`flex items-center space-x-1 ${getStatusColor(report.status)}`}>
                        {getStatusIcon(report.status)}
                        <span className="text-sm font-medium capitalize">{report.status}</span>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-dashboard-text">{report.name}</h3>
                        <p className="text-xs text-dashboard-text-secondary">
                          {report.standard} • Generated: {new Date(report.generatedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-dashboard-text-secondary">
                        {report.summary.coveragePercentage}% coverage
                      </span>
                      <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {selectedReport === report.id && (
                    <div className="mt-4 pt-4 border-t border-dashboard-border">
                      <h4 className="text-sm font-medium text-dashboard-text mb-3">Report Sections</h4>
                      <div className="space-y-2">
                        {report.sections.map((section) => (
                          <div key={section.id} className="flex items-center justify-between p-2 bg-dashboard-bg rounded">
                            <div className="flex items-center space-x-2">
                              <div className={`flex items-center space-x-1 ${getSectionStatusColor(section.status)}`}>
                                {getSectionStatusIcon(section.status)}
                                <span className="text-xs font-medium capitalize">{section.status}</span>
                              </div>
                              <span className="text-sm text-dashboard-text">{section.title}</span>
                            </div>
                            <span className="text-xs text-dashboard-text-secondary capitalize">{section.type}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-dashboard-border">
                        <h4 className="text-sm font-medium text-dashboard-text mb-2">Summary</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-dashboard-text-secondary">Requirements:</span>
                            <span className="text-dashboard-text">{report.summary.coveredRequirements}/{report.summary.totalRequirements}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-dashboard-text-secondary">Tests:</span>
                            <span className="text-dashboard-text">{report.summary.passedTests}/{report.summary.totalTests}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-dashboard-text-secondary">Coverage:</span>
                            <span className="text-dashboard-text">{report.summary.coveragePercentage}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-dashboard-text-secondary">Issues:</span>
                            <span className="text-dashboard-text">{report.summary.criticalIssues} critical, {report.summary.warnings} warnings</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'validation' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-semibold text-dashboard-text">Validation Rules</h3>
              <button className="flex items-center space-x-1 px-3 py-1 bg-accent-500 text-white rounded-md text-sm hover:bg-accent-600">
                <Plus className="w-4 h-4" />
                <span>Add Rule</span>
              </button>
            </div>
            <div className="space-y-3">
              {mockComplianceConfig.validationRules.map((rule) => (
                <div key={rule.id} className="p-4 border border-dashboard-border rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="text-sm font-medium text-dashboard-text">{rule.name}</h4>
                      <p className="text-xs text-dashboard-text-secondary mt-1">{rule.description}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        rule.severity === 'error' ? 'bg-red-100 text-red-800' :
                        rule.severity === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {rule.severity}
                      </span>
                      <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs text-dashboard-text-secondary">
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="text-dashboard-text capitalize">{rule.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Condition:</span>
                      <span className="text-dashboard-text font-mono">{rule.condition}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'standards' && (
          <div className="space-y-4">
            <div className="bg-dashboard-bg border border-dashboard-border rounded-lg p-4">
              <h3 className="text-md font-semibold text-dashboard-text mb-4">Compliance Standards</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-dashboard-border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-accent-400" />
                    <div>
                      <h4 className="text-sm font-medium text-dashboard-text">DO-178C</h4>
                      <p className="text-xs text-dashboard-text-secondary">Software Considerations in Airborne Systems</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-green-500">Active</span>
                    <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border border-dashboard-border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-accent-400" />
                    <div>
                      <h4 className="text-sm font-medium text-dashboard-text">DO-330</h4>
                      <p className="text-xs text-dashboard-text-secondary">Software Tool Qualification Considerations</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-green-500">Active</span>
                    <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border border-dashboard-border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-gray-400" />
                    <div>
                      <h4 className="text-sm font-medium text-dashboard-text">ISO-26262</h4>
                      <p className="text-xs text-dashboard-text-secondary">Road Vehicles - Functional Safety</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Inactive</span>
                    <button className="p-1 text-dashboard-text-secondary hover:text-accent-400">
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CompliancePanel 