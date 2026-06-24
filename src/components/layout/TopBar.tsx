import React, { useState } from 'react';
import { Bell, Search, Clock, Wifi } from 'lucide-react';
import { format } from 'date-fns';

interface TopBarProps {
  title: string;
  subtitle?: string;
  emergencyAlerts?: number;
}

export function TopBar({ title, subtitle, emergencyAlerts = 0 }: TopBarProps) {
  const [now, setNow] = React.useState(new Date());
  const [showAlert, setShowAlert] = useState(false);

  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#0a1628]/90 backdrop-blur-md border-b border-[#1e293b] px-4 lg:px-6 py-3">
      <div className="flex items-center gap-4">
        {/* Title */}
        <div className="flex-1 min-w-0">
          <h1 className="text-white font-bold text-lg truncate">{title}</h1>
          {subtitle && <p className="text-[#64748b] text-xs truncate">{subtitle}</p>}
        </div>

        {/* Search - hidden on mobile */}
        <div className="hidden md:flex items-center gap-2 bg-[#111827] border border-[#1e293b] rounded-xl px-3 py-2 w-48 xl:w-64">
          <Search size={14} className="text-[#64748b] shrink-0" />
          <input
            type="text"
            placeholder="Search intersections..."
            className="bg-transparent text-sm text-[#94a3b8] placeholder-[#4b5563] outline-none w-full"
          />
        </div>

        {/* Live clock */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-[#64748b]">
          <Clock size={13} className="text-[#0ea5e9]" />
          <span className="font-mono text-[#94a3b8]">{format(now, 'HH:mm:ss')}</span>
        </div>

        {/* Connection status */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-[#22c55e]">
          <Wifi size={13} />
          <span>Live</span>
        </div>

        {/* Alerts */}
        <div className="relative">
          <button
            onClick={() => setShowAlert(!showAlert)}
            className="relative p-2 rounded-xl bg-[#111827] border border-[#1e293b] hover:border-[#0ea5e9]/40 transition-colors"
          >
            <Bell size={17} className="text-[#94a3b8]" />
            {emergencyAlerts > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#ef4444] text-white text-[10px] font-bold flex items-center justify-center">
                {emergencyAlerts}
              </span>
            )}
          </button>

          {showAlert && (
            <div className="absolute right-0 top-12 w-72 glass border border-[#1e293b] rounded-xl shadow-2xl z-50 p-3">
              <p className="text-white text-sm font-semibold mb-2">Active Alerts</p>
              <div className="space-y-2">
                <div className="p-2 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20">
                  <p className="text-[#ef4444] text-xs font-semibold">🚨 Emergency</p>
                  <p className="text-[#94a3b8] text-xs">AMB-001 — Green Corridor Active</p>
                </div>
                <div className="p-2 rounded-lg bg-[#eab308]/10 border border-[#eab308]/20">
                  <p className="text-[#eab308] text-xs font-semibold">⚠️ High Congestion</p>
                  <p className="text-[#94a3b8] text-xs">T. Nagar — 94% congestion index</p>
                </div>
                {emergencyAlerts > 2 && (
                  <div className="p-2 rounded-lg bg-[#f97316]/10 border border-[#f97316]/20">
                    <p className="text-[#f97316] text-xs font-semibold">🔶 Carbon Alert</p>
                    <p className="text-[#94a3b8] text-xs">Porur Junction — Severe emissions</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
