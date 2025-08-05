

import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import ForgeSimLogo from '../components/ForgeSimLogo'

export default function ControlCenter() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{backgroundColor: '#2d2d2d'}}>
      <div className="w-full max-w-md mx-auto flex flex-col items-center">
        <div className="bg-foundry-900 border border-foundry-800 rounded-xl p-8 w-full flex flex-col items-center">
          <div className="mb-6">
            <ForgeSimLogo size="xl" />
          </div>
          <div className="flex items-center justify-center space-x-6 text-sm text-forgesim-teal mb-8">
            <span>Powered by STRATFAC (TM)</span>
            <span>•</span>
            <span>Omniverse IsaacSim</span>
          </div>
          <input
            type="text"
            placeholder="Username"
            className="mb-3 w-full px-4 py-2 rounded bg-foundry-800 border border-foundry-700 text-foundry-100 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            value={username}
            onChange={e => setUsername(e.target.value)}
            autoComplete="username"
          />
          <input
            type="password"
            placeholder="Password"
            className="mb-6 w-full px-4 py-2 rounded bg-foundry-800 border border-foundry-700 text-foundry-100 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <button 
            onClick={() => navigate('/projects')}
            className="w-full px-8 py-3 bg-forgesim-teal hover:bg-teal-600 text-white font-semibold rounded-lg transition-colors mb-6"
          >
            LOGIN
          </button>
          <div className="text-foundry-300 text-sm text-center mt-2">
            <p className="mb-2">
              <b>ForgeSim</b> is an immersive, model-based test and evaluation platform for next-generation military systems. Powered by STRATFAC (TM) and NVIDIA Omniverse IsaacSim, it enables rapid scenario building, digital twin simulation, real-time telemetry, and integrated analytics for advanced system validation.
            </p>
            <p>
              This technology unifies requirements, modeling, simulation, and analytics in a single digital thread—accelerating innovation, improving traceability, and reducing risk for complex defense programs.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
} 