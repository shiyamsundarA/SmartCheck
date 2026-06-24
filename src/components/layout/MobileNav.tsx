import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Ambulance, Bot, TrafficCone, Leaf } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/emergency', icon: Ambulance, label: 'Emergency' },
  { to: '/ai-analysis', icon: Bot, label: 'AI Analysis' },
  { to: '/signals', icon: TrafficCone, label: 'Signals' },
  { to: '/sustainability', icon: Leaf, label: 'Eco' },
];

export function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0a1628]/95 backdrop-blur-md border-t border-[#1e293b] mobile-nav-height">
      <div className="flex h-full">
        {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center gap-1 text-xs transition-colors
              ${isActive ? 'text-[#0ea5e9]' : 'text-[#64748b]'}`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-[#0ea5e9]/20' : ''}`}>
                  <Icon size={18} />
                </div>
                <span className="text-[10px] font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
