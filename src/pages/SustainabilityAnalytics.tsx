import React, { useState, useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { Leaf, Fuel, Clock, Award, Globe } from 'lucide-react';
import { TopBar } from '../components/layout/TopBar';
import { generateTrendData, INITIAL_SUSTAINABILITY } from '../data/simulatedData';

type Period = 'daily' | 'weekly' | 'monthly';

// COLORS removed — using inline colors

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass border border-[#1e293b] rounded-xl p-3 text-xs">
        <p className="text-[#94a3b8] mb-2 font-medium">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.name} style={{ color: entry.color }} className="font-semibold">
            {entry.name}: {entry.value}{entry.name.includes('%') || entry.name.includes('Score') ? '' : entry.unit || ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

interface MetricProgressProps {
  label: string;
  value: number;
  max: number;
  unit: string;
  color: string;
  icon: React.ElementType;
  description: string;
}

function MetricProgress({ label, value, max, unit, color, icon: Icon, description }: MetricProgressProps) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="glass rounded-2xl p-4 card-hover">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 rounded-xl" style={{ background: `${color}20` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div>
          <p className="text-white font-semibold text-sm">{label}</p>
          <p className="text-[#64748b] text-xs">{description}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-white font-bold text-xl">{value.toLocaleString()}</p>
          <p className="text-[#64748b] text-xs">{unit}</p>
        </div>
      </div>
      <div className="w-full h-2 bg-[#1e293b] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="flex justify-between mt-1 text-xs text-[#64748b]">
        <span>Progress</span>
        <span style={{ color }}>{pct}% of target</span>
      </div>
    </div>
  );
}

const SDG_METRICS = [
  { label: 'SDG 11 — Sustainable Cities', value: 78, color: '#0ea5e9', icon: '🏙️' },
  { label: 'SDG 13 — Climate Action', value: 65, color: '#22c55e', icon: '🌍' },
  { label: 'SDG 3 — Good Health', value: 82, color: '#a855f7', icon: '🏥' },
];

export default function SustainabilityAnalytics() {
  const [period, setPeriod] = useState<Period>('weekly');
  const trendData = useMemo(() => generateTrendData(period), [period]);
  const metrics = INITIAL_SUSTAINABILITY;

  const pieData = [
    { name: 'CO₂ Reduced', value: 35, color: '#22c55e' },
    { name: 'Idle Reduction', value: 28, color: '#0ea5e9' },
    { name: 'Fuel Saved', value: 22, color: '#a855f7' },
    { name: 'Route Opt.', value: 15, color: '#f97316' },
  ];

  return (
    <div className="flex-1 overflow-auto pb-20 lg:pb-6">
      <TopBar
        title="Sustainability Analytics"
        subtitle="Environmental impact & SDG progress tracking"
      />

      <div className="p-4 lg:p-6 space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricProgress
            label="CO₂ Reduction" value={metrics.co2Reduction} max={25}
            unit="tonnes today" color="#22c55e" icon={Leaf}
            description="vs. unoptimized baseline"
          />
          <MetricProgress
            label="Idle Time Saved" value={metrics.idleTimeReduction} max={100}
            unit="% reduction" color="#0ea5e9" icon={Clock}
            description="across all intersections"
          />
          <MetricProgress
            label="Fuel Savings" value={metrics.fuelSavings} max={5000}
            unit="litres saved" color="#a855f7" icon={Fuel}
            description="equivalent today"
          />
          <MetricProgress
            label="Efficiency Score" value={metrics.efficiencyScore} max={100}
            unit="/ 100 score" color="#f97316" icon={Award}
            description="overall system performance"
          />
        </div>

        {/* Period selector + main chart */}
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <p className="text-white font-semibold text-sm">Traffic Delay: Smart vs Traditional</p>
              <p className="text-[#64748b] text-xs">Seconds saved per vehicle at each timeframe</p>
            </div>
            <div className="flex gap-1 bg-[#0a1628] rounded-xl p-1">
              {(['daily', 'weekly', 'monthly'] as Period[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                    period === p ? 'bg-[#0ea5e9] text-white' : 'text-[#64748b] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={trendData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '11px' }}>{value}</span>} />
              <Bar dataKey="traditional" name="Traditional (sec)" fill="#ef4444" opacity={0.8} radius={[4, 4, 0, 0]} />
              <Bar dataKey="smart" name="Smart System (sec)" fill="#22c55e" opacity={0.9} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Middle row: CO2 trends + pie chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CO2 & Fuel savings trend */}
          <div className="glass rounded-2xl p-4">
            <p className="text-white font-semibold text-sm mb-1">CO₂ & Fuel Savings Trend</p>
            <p className="text-[#64748b] text-xs mb-4">kg CO₂ avoided / litres saved per period</p>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="co2Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '11px' }}>{value}</span>} />
                <Area type="monotone" dataKey="co2Saved" name="CO₂ Saved (kg)" stroke="#22c55e" fill="url(#co2Grad)" strokeWidth={2} />
                <Area type="monotone" dataKey="fuelSaved" name="Fuel Saved (L)" stroke="#0ea5e9" fill="url(#fuelGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Impact distribution */}
          <div className="glass rounded-2xl p-4">
            <p className="text-white font-semibold text-sm mb-1">Sustainability Impact Distribution</p>
            <p className="text-[#64748b] text-xs mb-4">Breakdown of environmental savings</p>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value}%`, '']}
                    contentStyle={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 8 }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ background: entry.color }} />
                    <div className="flex-1">
                      <p className="text-white text-xs font-medium">{entry.name}</p>
                      <div className="w-full h-1 bg-[#1e293b] rounded-full mt-1">
                        <div className="h-full rounded-full" style={{ width: `${entry.value}%`, background: entry.color }} />
                      </div>
                    </div>
                    <span className="text-[#94a3b8] text-xs">{entry.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SDG Progress */}
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <Globe size={16} className="text-[#0ea5e9]" />
            <p className="text-white font-semibold text-sm">UN Sustainable Development Goals Progress</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {SDG_METRICS.map((sdg) => (
              <div key={sdg.label} className="bg-[#0a1628] rounded-xl p-4 text-center">
                <p className="text-3xl mb-2">{sdg.icon}</p>
                <p className="text-[#64748b] text-xs mb-3">{sdg.label}</p>
                <div className="relative w-24 h-24 mx-auto">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="30" fill="none" stroke="#1e293b" strokeWidth="8" />
                    <circle
                      cx="40" cy="40" r="30" fill="none"
                      stroke={sdg.color}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 30}`}
                      strokeDashoffset={`${2 * Math.PI * 30 * (1 - sdg.value / 100)}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-bold text-xl">{sdg.value}%</span>
                  </div>
                </div>
                <p className="text-[#64748b] text-xs mt-2">Target Achievement</p>
              </div>
            ))}
          </div>

          {/* SDG Stats row */}
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-[#1e293b]">
            <div className="text-center">
              <p className="text-[#22c55e] font-bold text-xl">18.4T</p>
              <p className="text-[#64748b] text-xs">CO₂ Avoided Today</p>
            </div>
            <div className="text-center">
              <p className="text-[#0ea5e9] font-bold text-xl">34%</p>
              <p className="text-[#64748b] text-xs">Response Time Improvement</p>
            </div>
            <div className="text-center">
              <p className="text-[#a855f7] font-bold text-xl">3,240L</p>
              <p className="text-[#64748b] text-xs">Fuel Saved Today</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
