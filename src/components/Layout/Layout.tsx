import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Menu, 
  X, 
  Home, 
  Server, 
  Database, 
  Settings, 
  BarChart3, 
  FileText, 
  Layers,
  Cpu,
  Activity,
  Globe,
  Shield,
  Zap,
  Target,
  Gauge,
  Network,
  Monitor,
  BarChart,
  PieChart,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  FolderOpen,
  GitBranch,
  Code,
  TestTube,
  Rocket,
  Eye,
  Camera,
  Radio,
  Navigation
} from 'lucide-react'
import ForgeSimLogo from '../ForgeSimLogo'

interface LayoutProps {
  children: React.ReactNode
}

const navigation = [
  { name: 'Login', href: '/', icon: Home },
  { name: 'Projects', href: '/projects', icon: FolderOpen },
  { name: 'Digital Test Environment', href: '/scenario-builder', icon: GitBranch },
  { name: 'Live Simulation', href: '/live-simulation', icon: Rocket, parent: 'Digital Test Environment' },
  { name: 'Analytics/Results', href: '/analytics-results', icon: BarChart3 },
  { name: 'Telemetry Stream', href: '/telemetry-stream', icon: Network },
  { name: 'System Architecture', href: '/system-architecture', icon: Server },
  { name: 'Assets', href: '/assets', icon: Database },
  { name: '3D Viewer Test', href: '/test-3d-viewer', icon: Camera },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-dashboard-bg">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-dashboard-bg/80" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-64 bg-dashboard-panel border-r border-dashboard-border">
          <div className="flex items-center justify-between p-4 border-b border-dashboard-border">
            <Link 
              to="/" 
              onClick={() => {
                setSidebarOpen(false)
                window.location.reload()
              }}
              className="hover:opacity-80 transition-opacity cursor-pointer"
            >
              <ForgeSimLogo size="lg" />
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-dashboard-text hover:text-dashboard-text-secondary"
            >
              <X size={20} />
            </button>
          </div>
          <nav className="p-4 space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-forgesim-teal text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <item.icon size={20} />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-dashboard-panel border-r border-dashboard-border">
          <div className="flex items-center p-4 border-b border-dashboard-border">
            <Link 
              to="/" 
              onClick={() => window.location.reload()}
              className="hover:opacity-80 transition-opacity cursor-pointer"
            >
              <ForgeSimLogo size="lg" />
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item, idx) => {
              if (item.parent) return null;
              const isActive = location.pathname === item.href;
              return (
                <div key={item.name}>
                  <Link
                    to={item.href}
                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-forgesim-teal text-white'
                        : 'text-gray-400 hover:bg-dashboard-border hover:text-dashboard-text-secondary'
                    }`}
                  >
                    <item.icon size={18} className={`mr-3 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    {item.name}
                  </Link>
                  {/* Render sub-links */}
                  {navigation.filter(sub => sub.parent === item.name).map(sub => (
                    <Link
                      key={sub.name}
                      to={sub.href}
                      className={`flex items-center pl-8 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        location.pathname === sub.href
                          ? 'bg-teal-700 text-white'
                          : 'text-gray-400 hover:bg-dashboard-border hover:text-dashboard-text-secondary'
                      }`}
                    >
                      <sub.icon size={16} className={`mr-2 ${location.pathname === sub.href ? 'text-white' : 'text-gray-400'}`} />
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )
            })}
          </nav>
          <div className="p-4 border-t border-dashboard-border">
            <Link
              to="/settings"
              className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-dashboard-text hover:bg-dashboard-border hover:text-dashboard-text-secondary"
            >
              <Settings size={18} className="mr-3" />
              Settings
            </Link>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-dashboard-panel border-b border-dashboard-border">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-dashboard-text hover:text-dashboard-text-secondary"
            >
              <Menu size={20} />
            </button>
            <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Main Header */}
        <div className="bg-black border-b border-gray-800">
          <div className="px-6 py-4">
            <div className="text-center">
              <ForgeSimLogo size="xl" className="mb-2" />
              <p className="text-forgesim-teal text-sm">Model-Based Systems Engineering Platform</p>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6 bg-dashboard-bg min-h-screen">
          {children}
        </main>
      </div>
    </div>
  )
} 