import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import Dashboard from './pages/Dashboard';
import EmergencyMonitoring from './pages/EmergencyMonitoring';
import AIAnalysis from './pages/AIAnalysis';
import SignalControl from './pages/SignalControl';
import SustainabilityAnalytics from './pages/SustainabilityAnalytics';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#030712]">
        {/* Desktop sidebar */}
        <Sidebar />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/emergency" element={<EmergencyMonitoring />} />
            <Route path="/ai-analysis" element={<AIAnalysis />} />
            <Route path="/signals" element={<SignalControl />} />
            <Route path="/sustainability" element={<SustainabilityAnalytics />} />
          </Routes>
        </div>

        {/* Mobile bottom nav */}
        <MobileNav />
      </div>
    </BrowserRouter>
  );
}
