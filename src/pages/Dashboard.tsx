import React, { useMemo, useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from 'react-leaflet';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts';
import {
  Car, Activity, AlertTriangle, Leaf, Ambulance, Clock,
  TrendingDown, TrendingUp, Minus, Zap, ShieldAlert,
} from 'lucide-react';
import { TopBar } from '../components/layout/TopBar';
import { useTrafficSimulation } from '../hooks/useTrafficSimulation';
import { useEmergencyVehicles } from '../hooks/useEmergencyVehicles';
import { DENSITY_COLORS } from '../data/simulatedData';
import 'leaflet/dist/leaflet.css';

const CHART_DATA_POINTS = 12;

function generateFlowData() {
  return Array.from({ length: CHART_DATA_POINTS }, (_, i) => ({
    time: `${String(7 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`,
    vehicles: Math.floor(Math.random() * 300) + 150,
    congestion: Math.floor(Math.random() * 60) + 30,
    emissions: Math.floor(Math.random() * 40) + 20,
  }));
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  unit?: string;
  change?: number;
  color: string;
  glowClass?: string;
  prefix?: string;
}

function StatCard({ icon: Icon, label, value, unit, change, color, glowClass, prefix }: StatCardProps) {
  const isPositive = (change ?? 0) > 0;
  const TrendIcon = change === 0 ? Minus : isPositive ? TrendingUp : TrendingDown;

  return (
    <div className={`glass card-hover rounded-2xl p-4 xl:p-5 relative overflow-hidden ${glowClass}`}>
      {/* Background gradient */}
      <div
        className="absolute inset-0 opacity-5 rounded-2xl"
        style={{ background: `radial-gradient(circle at top right, ${color}, transparent)` }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 rounded-xl" style={{ background: `${color}20` }}>
            <Icon size={18} style={{ color }} />
          </div>
          {change !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-medium ${isPositive ? 'text-[#ef4444]' : 'text-[#22c55e]'}`}>
              <TrendIcon size={12} />
              <span>{Math.abs(change)}%</span>
            </div>
          )}
        </div>
        <p className="text-[#64748b] text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
        <div className="flex items-end gap-1.5">
          {prefix && <span className="text-[#94a3b8] text-sm font-medium mb-0.5">{prefix}</span>}
          <span className="text-white font-bold text-2xl xl:text-3xl leading-none">{value}</span>
          {unit && <span className="text-[#64748b] text-sm font-medium mb-0.5">{unit}</span>}
        </div>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass border border-[#1e293b] rounded-xl p-3 text-xs">
        <p className="text-[#94a3b8] mb-1">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.name} style={{ color: entry.color }} className="font-medium">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const {
    intersections, totalVehicles, activeIntersections,
    congestionIndex, carbonScore, emergencyAlerts, avgResponseTime,
  } = useTrafficSimulation();
  const { ambulances } = useEmergencyVehicles();
  const [flowData, setFlowData] = useState(generateFlowData);
  const [period, setPeriod] = useState<'1H' | '6H' | '24H'>('6H');

  useEffect(() => {
    const id = setInterval(() => {
      setFlowData((prev) => [
        ...prev.slice(1),
        {
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          vehicles: Math.floor(Math.random() * 300) + 150,
          congestion: Math.floor(Math.random() * 60) + 30,
          emissions: Math.floor(Math.random() * 40) + 20,
        },
      ]);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const critical = useMemo(() => intersections.filter((i) => i.density === 'Critical'), [intersections]);
  const highDensity = useMemo(() => intersections.filter((i) => i.density === 'High'), [intersections]);

  return (
    <div className="flex-1 overflow-auto pb-20 lg:pb-6">
      <TopBar
        title="Traffic Dashboard"
        subtitle={`${intersections.length} intersections monitored — Thoothukudi, Tamil Nadu`}
        emergencyAlerts={emergencyAlerts}
      />

      <div className="p-4 lg:p-6 space-y-6">
        {/* Emergency banner */}
        {emergencyAlerts > 0 && (
          <div className="emergency-glow rounded-2xl glass-red p-4 flex items-center gap-3 slide-in">
            <ShieldAlert size={20} className="text-[#ef4444] shrink-0" />
            <div>
              <p className="text-[#ef4444] font-semibold text-sm">
                🚨 {emergencyAlerts} Emergency Vehicle{emergencyAlerts > 1 ? 's' : ''} Active
              </p>
              <p className="text-[#94a3b8] text-xs">
                AMB-001 Green Corridor active — Anna Salai to Government General Hospital
              </p>
            </div>
            <div className="ml-auto px-3 py-1 bg-[#ef4444]/20 rounded-lg">
              <p className="text-[#ef4444] text-xs font-bold">LIVE</p>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 xl:gap-4">
          <StatCard
            icon={Car} label="Total Vehicles" value={totalVehicles.toLocaleString()}
            change={8} color="#0ea5e9" glowClass="glow-blue"
          />
          <StatCard
            icon={Activity} label="Active Intersections" value={activeIntersections}
            color="#06b6d4"
          />
          <StatCard
            icon={Zap} label="Congestion Index" value={congestionIndex}
            unit="%" change={-5} color="#eab308"
          />
          <StatCard
            icon={Leaf} label="Carbon Risk Score" value={carbonScore}
            change={-3} color="#22c55e" glowClass="glow-green"
          />
          <StatCard
            icon={AlertTriangle} label="Emergency Alerts" value={emergencyAlerts}
            color="#ef4444" glowClass={emergencyAlerts > 0 ? 'emergency-glow' : ''}
          />
          <StatCard
            icon={Clock} label="Avg Response" value={avgResponseTime}
            unit="min" change={-12} color="#a855f7"
          />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Live Map */}
          <div className="xl:col-span-2 glass rounded-2xl overflow-hidden" style={{ height: '380px' }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
              <div>
                <p className="text-white font-semibold text-sm">Live Traffic Heatmap</p>
                <p className="text-[#64748b] text-xs">Thoothukudi Metropolitan Area</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#22c55e]" /> Low</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#eab308]" /> Med</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#f97316]" /> High</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#ef4444]" /> Critical</span>
              </div>
            </div>
            <MapContainer
              center={[8.7650, 78.1400]}
              zoom={13}
              style={{ height: 'calc(100% - 56px)', width: '100%' }}
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution=""
              />
              {intersections.map((int) => (
                <CircleMarker
                  key={int.id}
                  center={[int.coordinates.lat, int.coordinates.lng]}
                  radius={Math.max(8, int.congestionScore / 8)}
                  fillColor={DENSITY_COLORS[int.density]}
                  color={DENSITY_COLORS[int.density]}
                  weight={2}
                  opacity={0.9}
                  fillOpacity={0.6}
                >
                  <Popup>
                    <div className="text-[#f1f5f9]">
                      <p className="font-bold">{int.name}</p>
                      <p className="text-xs text-[#94a3b8]">{int.location}</p>
                      <div className="mt-2 space-y-1 text-xs">
                        <p>Vehicles: <span className="text-[#0ea5e9]">{int.vehicleCount}</span></p>
                        <p>Congestion: <span style={{ color: DENSITY_COLORS[int.density] }}>{int.density}</span></p>
                        <p>Wait Time: <span className="text-[#eab308]">{int.waitTime}s</span></p>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
              {/* Ambulance routes */}
              {ambulances.map((amb) => (
                <React.Fragment key={amb.id}>
                  <Polyline
                    positions={amb.routePoints.map((p) => [p.lat, p.lng])}
                    color={amb.greenCorridorActive ? '#22c55e' : '#0ea5e9'}
                    weight={3}
                    dashArray={amb.greenCorridorActive ? undefined : '8, 6'}
                    opacity={0.8}
                  />
                  <CircleMarker
                    center={[amb.currentLocation.lat, amb.currentLocation.lng]}
                    radius={10}
                    fillColor="#ef4444"
                    color="#fff"
                    weight={2}
                    fillOpacity={0.95}
                  >
                    <Popup>
                      <div className="text-[#f1f5f9]">
                        <p className="font-bold text-[#ef4444]">🚑 {amb.callSign}</p>
                        <p className="text-xs">{amb.currentAddress}</p>
                        <p className="text-xs text-[#22c55e]">
                          {amb.greenCorridorActive ? '✅ Green Corridor Active' : '⏳ En Route'}
                        </p>
                        <p className="text-xs">ETA: {Math.round(amb.estimatedArrivalTime / 60)} min</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                </React.Fragment>
              ))}
            </MapContainer>
          </div>

          {/* Congestion Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-white font-semibold text-sm">Congestion Monitor</p>
              <span className="text-[#64748b] text-xs">{critical.length + highDensity.length} hotspots</span>
            </div>
            <div className="space-y-2 max-h-[330px] overflow-y-auto pr-1">
              {[...critical, ...highDensity].slice(0, 6).map((int) => (
                <div key={int.id} className="glass card-hover rounded-xl p-3 cursor-pointer">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-white text-xs font-semibold truncate flex-1">{int.name}</p>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full ml-2"
                      style={{
                        color: DENSITY_COLORS[int.density],
                        background: `${DENSITY_COLORS[int.density]}20`,
                      }}
                    >
                      {int.density}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1e293b] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${int.congestionScore}%`,
                        background: DENSITY_COLORS[int.density],
                      }}
                    />
                  </div>
                  <div className="flex justify-between mt-1.5 text-xs text-[#64748b]">
                    <span>{int.vehicleCount} vehicles</span>
                    <span>Wait: {int.waitTime}s</span>
                    <span>{int.congestionScore}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Traffic Flow Chart */}
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white font-semibold text-sm">Traffic Flow Analytics</p>
                <p className="text-[#64748b] text-xs">Live vehicle count & congestion</p>
              </div>
              <div className="flex gap-1">
                {(['1H', '6H', '24H'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`px-2 py-1 text-xs rounded-lg transition-colors ${
                      period === p ? 'bg-[#0ea5e9] text-white' : 'text-[#64748b] hover:text-white bg-[#1e293b]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={flowData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="vehicleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="congestionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="vehicles" name="Vehicles" stroke="#0ea5e9" fill="url(#vehicleGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="congestion" name="Congestion%" stroke="#22c55e" fill="url(#congestionGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Sustainability metrics */}
          <div className="glass rounded-2xl p-4">
            <div className="mb-4">
              <p className="text-white font-semibold text-sm">Sustainability Metrics</p>
              <p className="text-[#64748b] text-xs">Smart vs Traditional delay comparison</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={[
                  { name: 'Low', traditional: 45, smart: 15 },
                  { name: 'Medium', traditional: 70, smart: 25 },
                  { name: 'High', traditional: 120, smart: 45 },
                  { name: 'Critical', traditional: 180, smart: 65 },
                ]}
                margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '11px' }}>{value}</span>}
                />
                <Bar dataKey="traditional" name="Traditional (sec)" fill="#ef4444" opacity={0.7} radius={[3, 3, 0, 0]} />
                <Bar dataKey="smart" name="Smart System (sec)" fill="#22c55e" opacity={0.9} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Emergency status panel */}
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-white font-semibold text-sm">Emergency Status Panel</p>
            <span className="text-[#ef4444] text-xs font-bold animate-pulse">● LIVE</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ambulances.map((amb) => (
              <div
                key={amb.id}
                className={`rounded-xl p-3 border transition-all ${
                  amb.greenCorridorActive
                    ? 'glass-green border-[#22c55e]/30 emergency-glow'
                    : 'glass border-[#1e293b]'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Ambulance
                    size={16}
                    className={amb.greenCorridorActive ? 'text-[#22c55e]' : 'text-[#0ea5e9]'}
                  />
                  <p className="text-white text-xs font-bold">{amb.id}</p>
                  <span
                    className={`ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      amb.priority === 'P1'
                        ? 'bg-[#ef4444]/20 text-[#ef4444]'
                        : amb.priority === 'P2'
                        ? 'bg-[#f97316]/20 text-[#f97316]'
                        : 'bg-[#eab308]/20 text-[#eab308]'
                    }`}
                  >
                    {amb.priority}
                  </span>
                </div>
                <p className="text-[#94a3b8] text-xs truncate">📍 {amb.currentAddress}</p>
                <p className="text-[#94a3b8] text-xs truncate mt-0.5">🏥 {amb.destinationAddress}</p>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-[#64748b]">ETA: <span className="text-[#0ea5e9]">{Math.round(amb.estimatedArrivalTime / 60)} min</span></span>
                  {amb.greenCorridorActive && (
                    <span className="text-[#22c55e] font-bold text-[10px]">✅ GREEN CORRIDOR</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
