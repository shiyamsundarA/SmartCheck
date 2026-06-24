import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Ambulance, Bot, TrafficCone, Leaf,
  Radio, Activity, ChevronRight,
} from 'lucide-react';
import { SDG_GOALS } from '../../data/simulatedData';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/emergency', icon: Ambulance, label: 'Emergency Monitor' },
  { to: '/ai-analysis', icon: Bot, label: 'AI Traffic Analysis' },
  { to: '/signals', icon: TrafficCone, label: 'Signal Control' },
  { to: '/sustainability', icon: Leaf, label: 'Sustainability' },
];

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col sidebar-width bg-[#0a1628] border-r border-[#1e293b] h-screen sticky top-0 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-[#1e293b]">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0ea5e9] to-[#22c55e] flex items-center justify-center glow-blue">
            <Activity size={20} className="text-white" />
          </div>
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#22c55e] border-2 border-[#0a1628]" />
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-tight">SmartTraffic</p>
          <p className="text-[#0ea5e9] text-xs font-medium">AI Control Center</p>
        </div>
      </div>

      {/* Live Status */}
      <div className="mx-4 mt-4 p-3 rounded-xl glass-green">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22c55e]" />
          </span>
          <span className="text-[#22c55e] text-xs font-semibold">SYSTEM ONLINE</span>
        </div>
        <p className="text-[#94a3b8] text-xs mt-1">AI Optimization Active</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-[#64748b] text-xs font-semibold uppercase tracking-wider px-2 mb-3">Navigation</p>
        {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
              ${isActive
                ? 'bg-gradient-to-r from-[#0ea5e9]/20 to-[#22c55e]/10 text-white border border-[#0ea5e9]/30 glow-blue'
                : 'text-[#94a3b8] hover:text-white hover:bg-[#1e293b]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'text-[#0ea5e9]' : 'text-[#64748b] group-hover:text-[#94a3b8]'} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={14} className="text-[#0ea5e9]" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* SDG Goals */}
      <div className="px-4 pb-4 border-t border-[#1e293b] pt-4">
        <p className="text-[#64748b] text-xs font-semibold uppercase tracking-wider mb-3">SDG Goals</p>
        <div className="space-y-2">
          {SDG_GOALS.map((sdg) => (
            <div key={sdg.number} className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#111827]">
              <span className="text-sm">{sdg.icon}</span>
              <div>
                <p className="text-white text-xs font-medium">SDG {sdg.number}</p>
                <p className="text-[#64748b] text-xs">{sdg.label}</p>
              </div>
              <div className="ml-auto w-2 h-2 rounded-full" style={{ background: sdg.color }} />
            </div>
          ))}
        </div>

        {/* Live Signal */}
        <div className="mt-3 flex items-center gap-2 text-xs text-[#64748b]">
          <Radio size={12} className="text-[#0ea5e9] animate-pulse" />
          <span>Live IoT Data Feed Active</span>
        </div>
      </div>
    </aside>
  );
}
