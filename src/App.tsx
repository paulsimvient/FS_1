import { Routes, Route } from 'react-router-dom'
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
import { TelemetryDirectoryProvider } from './contexts/TelemetryDirectoryContext';
import AnalyticsResultsPage from './pages/AnalyticsResultsPage';
import Projects from './pages/Templates';
import DigitalTwinTestPage from './pages/DigitalTwinTest';
import LiveSimulation from './pages/LiveSimulation';

import Assets from './pages/Assets';
import Test3DViewer from './pages/Test3DViewer';

function App() {
  return (
    <TelemetryDirectoryProvider>
      <DigitalTestbedProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<ControlCenter />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/test-3d-viewer" element={<Test3DViewer />} />
            <Route path="/scenario-builder" element={<ScenarioBuilder />} />
            <Route path="/simulation-wait" element={<SimulationWait />} />
            <Route path="/test-replay" element={<TestReplay />} />
            <Route path="/requirements" element={<RequirementsView />} />
            <Route path="/sysml" element={<SysMLView />} />
            <Route path="/verification" element={<VerificationView />} />

            <Route path="/system-architecture" element={<SystemArchitecture />} />
            <Route path="/telemetry-stream" element={<TelemetryStreamPage />} />
            <Route path="/analytics-results" element={<AnalyticsResultsPage />} />
            <Route path="/digital-twin/test" element={<DigitalTwinTestPage />} />
            <Route path="/digital-twin/framework" element={<ScenarioBuilder />} />
            <Route path="/live-simulation" element={<LiveSimulation />} />

          </Routes>
        </Layout>
      </DigitalTestbedProvider>
    </TelemetryDirectoryProvider>
  )
}

export default App 