import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import FlightControllerPage from './pages/FlightControllerPage.jsx'
import GroundStationPage from './pages/GroundStationPage.jsx'
import AITrafficPage from './pages/AITrafficPage.jsx'

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/flight-controller" element={<FlightControllerPage />} />
        <Route path="/ground-station" element={<GroundStationPage />} />
        <Route path="/ai-traffic-monitoring" element={<AITrafficPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
