import React, { useState } from 'react';

const description = (
  <>
    <p className="mb-4 text-foundry-400 text-center">
      Digital Thread is an immersive, model-based test and evaluation platform for next-generation military systems. Powered by STRATFAC (TM) and NVIDIA Omniverse IsaacSim, it enables rapid scenario building, digital twin simulation, real-time telemetry, and integrated analytics for advanced system validation.
    </p>
    <p className="mb-8 text-foundry-400 text-center">
      This technology unifies requirements, modeling, simulation, and analytics in a single digital thread—accelerating innovation, improving traceability, and reducing risk for complex defense programs.
    </p>
  </>
);

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement authentication logic here
    alert('Login submitted!');
  };
  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-dashboard-bg pt-20">
      <div className="max-w-md w-full bg-foundry-900 p-8 rounded-lg shadow-lg border border-foundry-700">
        <h1 className="text-3xl font-bold text-foundry-100 mb-6 text-center">Login:</h1>
        {description}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full px-4 py-2 rounded border border-foundry-700 bg-foundry-800 text-foundry-100"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-4 py-2 rounded border border-foundry-700 bg-foundry-800 text-foundry-100"
            required
          />
          <button
            type="submit"
            className="w-full py-2 bg-accent-600 text-white rounded hover:bg-accent-700 font-semibold"
          >
            Log In
          </button>
        </form>
      </div>
    </div>
  );
} 