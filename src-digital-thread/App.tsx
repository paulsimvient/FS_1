import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom'
import { DigitalTestbedProvider } from './contexts/DigitalTestbedContext'
import Layout from './components/Layout/Layout'
import ControlCenter from './pages/ControlCenter'
import ScenarioBuilder from './pages/ScenarioBuilder'
import SimulationWait from './pages/SimulationWait'

import Analytics from './pages/OutcomeEvaluator'
import TestReplay from './pages/TestReplay'
import RequirementsView from './pages/RequirementsView'
import SysMLView from './pages/SysMLView'
import VerificationView from './pages/VerificationView'
import SystemArchitecture from './pages/SystemArchitecture'
import TelemetryStreamPage from './pages/TelemetryStreamPage'
import NpyViewerPage from './pages/NpyViewerPage'
import TelemetryGraphsPage from './pages/TelemetryGraphsPage'
import AgileIntegrationPage from './pages/AgileIntegrationPage'
import ThreadPipeline from './pages/ThreadPipeline';
import { TelemetryDirectoryProvider } from './contexts/TelemetryDirectoryContext';
import AnalyticsResultsPage from './pages/AnalyticsResultsPage';
import Templates from './pages/Templates';
import Login from './pages/Login';
import Test3DViewer from './pages/Test3DViewer';

function App() {
  return (
    <TelemetryDirectoryProvider>
      <DigitalTestbedProvider>
        <Layout>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/scenario-builder" element={<ScenarioBuilder />} />
            <Route path="/simulation-wait" element={<SimulationWait />} />
            <Route path="/test-replay" element={<TestReplay />} />
            <Route path="/requirements" element={<RequirementsView />} />
            <Route path="/sysml" element={<SysMLView />} />
            <Route path="/verification" element={<VerificationView />} />
            <Route path="/system-architecture" element={<SystemArchitecture />} />
            <Route path="/telemetry-stream" element={<TelemetryStreamPage />} />
            <Route path="/analytics-results" element={<AnalyticsResultsPage />} />
            <Route path="/thread-pipeline" element={<ThreadPipeline />} />
            <Route path="/test-3d-viewer" element={<Test3DViewer />} />
          </Routes>
        </Layout>
      </DigitalTestbedProvider>
    </TelemetryDirectoryProvider>
  )
}

export default App 