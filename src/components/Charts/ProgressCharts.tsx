import React from 'react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts'
import { Project, VModelStage, Requirement, Component, TestCase } from '../../types/mbse'

interface ProgressChartsProps {
  project: Project
}

const COLORS = {
  completed: '#10b981',
  inProgress: '#f59e0b',
  notStarted: '#6b7280',
  blocked: '#ef4444',
  approved: '#3b82f6',
  underReview: '#f59e0b',
  draft: '#6b7280',
  verified: '#10b981',
  partialVerification: '#f59e0b',
  validated: '#3b82f6',
  passed: '#10b981',
  failed: '#ef4444',
  passedWithDegradation: '#f59e0b'
}

export default function ProgressCharts({ project }: ProgressChartsProps) {
  // Chart 1: V-Model Stage Progress
  const vModelProgressData = project.vModelStages.map(stage => ({
    name: stage.name,
    progress: stage.progress,
    status: stage.status,
    phase: stage.phase
  }))

  // Chart 2: Requirements Status Distribution
  const requirementsStatusData = project.requirements.reduce((acc, req) => {
    const status = req.status
    const existing = acc.find(item => item.name === status)
    if (existing) {
      existing.value++
    } else {
      acc.push({ name: status, value: 1 })
    }
    return acc
  }, [] as { name: string; value: number }[])

  // Chart 3: Test Results Timeline
  const testResultsData = project.testCases
    .filter(test => test.results && test.results.length > 0)
    .flatMap(test => test.results!.map(result => ({
      name: test.name,
      date: new Date(result.timestamp).toLocaleDateString(),
      status: result.status,
      duration: result.duration / 1000 // Convert to seconds
    })))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  // Chart 4: Component Status by Type
  const componentStatusData = project.components.reduce((acc, comp) => {
    const type = comp.type
    const status = comp.status
    const existing = acc.find(item => item.type === type && item.status === status)
    if (existing) {
      existing.count++
    } else {
      acc.push({ type, status, count: 1 })
    }
    return acc
  }, [] as { type: string; status: string; count: number }[])

  // Chart 5: Traceability Coverage Radar
  const traceabilityData = [
    {
      metric: 'Requirements → Tests',
      coverage: (project.requirements.filter(r => 
        project.testCases.some(t => t.requirements.includes(r.id))
      ).length / project.requirements.length) * 100
    },
    {
      metric: 'Requirements → Components',
      coverage: (project.requirements.filter(r => 
        project.components.some(c => c.requirements.includes(r.id))
      ).length / project.requirements.length) * 100
    },
    {
      metric: 'Components → Tests',
      coverage: (project.components.filter(c => 
        project.testCases.some(t => t.components.includes(c.id))
      ).length / project.components.length) * 100
    },
    {
      metric: 'Tests → Requirements',
      coverage: (project.testCases.filter(t => t.requirements.length > 0).length / project.testCases.length) * 100
    },
    {
      metric: 'V-Model Completion',
      coverage: project.vModelStages.reduce((acc, stage) => acc + stage.progress, 0) / project.vModelStages.length
    }
  ]

  return (
    <div className="space-y-6">
      {/* Chart 1: V-Model Stage Progress */}
      <div className="card">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">V-Model Stage Progress</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={vModelProgressData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
            />
            <YAxis 
              domain={[0, 100]}
              tick={{ fill: '#9ca3af' }}
              label={{ value: 'Progress (%)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#f9fafb'
              }}
            />
            <Bar 
              dataKey="progress" 
              fill="#3b82f6"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Chart 2: Requirements Status Distribution */}
      <div className="card">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">Requirements Status Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={requirementsStatusData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {requirementsStatusData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.name as keyof typeof COLORS] || '#6b7280'} 
                />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#f9fafb'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Chart 3: Test Results Timeline */}
      <div className="card">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">Test Results Timeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={testResultsData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="date" 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
            />
            <YAxis 
              tick={{ fill: '#9ca3af' }}
              label={{ value: 'Duration (seconds)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#f9fafb'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="duration" 
              stroke="#3b82f6" 
              fill="#3b82f6" 
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chart 4: Component Status by Type */}
      <div className="card">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">Component Status by Type</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={componentStatusData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="type" 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
            />
            <YAxis 
              tick={{ fill: '#9ca3af' }}
              label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#f9fafb'
              }}
            />
            <Legend />
            <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]}>
              {componentStatusData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.status as keyof typeof COLORS] || '#6b7280'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Chart 5: Traceability Coverage Radar */}
      <div className="card">
        <h3 className="text-lg font-semibold text-foundry-100 mb-4">Traceability Coverage Analysis</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={traceabilityData}>
            <PolarGrid stroke="#374151" />
            <PolarAngleAxis 
              dataKey="metric" 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
            />
            <PolarRadiusAxis 
              domain={[0, 100]}
              tick={{ fill: '#9ca3af' }}
            />
            <Radar
              name="Coverage %"
              dataKey="coverage"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.3}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#f9fafb'
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
} 