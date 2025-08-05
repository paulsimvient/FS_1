import React, { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  GitBranch, 
  FileText, 
  Layers, 
  CheckSquare,
  Settings,
  Menu,
  X,
  BarChart3,
  Play,
  Eye,
  RefreshCw,
  Zap,
  Server,
  Wifi,
  TestTube,
  Building
} from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

const navigation = [
  { name: 'Login', href: '/', icon: LayoutDashboard },
  { name: 'Templates', href: '/templates', icon: FileText },
  { name: 'Thread Pipeline', href: '/thread-pipeline', icon: Building },
  { name: 'Synthetic Environment', href: '/scenario-builder', icon: GitBranch },
  { name: 'Analytics/Results', href: '/analytics-results', icon: BarChart3 },
  { name: 'Telemetry Stream', href: '/telemetry-stream', icon: Wifi },
  { name: 'System Architecture', href: '/system-architecture', icon: Server },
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
              className="text-xl font-semibold text-dashboard-text hover:text-accent-400 transition-colors cursor-pointer"
            >
              Digital Thread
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
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-600 text-white'
                      : 'text-gray-400 hover:bg-dashboard-border hover:text-dashboard-text-secondary'
                  }`}
                >
                  <item.icon size={18} className={`mr-3 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  {item.name}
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
              className="text-xl font-semibold text-dashboard-text hover:text-accent-400 transition-colors cursor-pointer"
            >
              Digital Thread
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-600 text-white'
                      : 'text-gray-400 hover:bg-dashboard-border hover:text-dashboard-text-secondary'
                  }`}
                >
                  <item.icon size={18} className={`mr-3 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  {item.name}
                </Link>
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
        <div className="bg-gradient-to-r from-foundry-900 to-foundry-800 border-b border-foundry-700">
          <div className="px-6 py-4">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-foundry-100 mb-2">
                Login:
              </h1>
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