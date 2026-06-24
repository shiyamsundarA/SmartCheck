import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import {
  Ambulance, MapPin, Clock, Zap, Shield, Navigation,
  CheckCircle2, AlertCircle,
} from 'lucide-react';
import { TopBar } from '../components/layout/TopBar';
import { useEmergencyVehicles } from '../hooks/useEmergencyVehicles';
import { makeGreenCorridorDecision } from '../utils/aiDecisionLogic';
import 'leaflet/dist/leaflet.css';

const PRIORITY_COLORS = { P1: '#ef4444', P2: '#f97316', P3: '#eab308' };
const PRIORITY_LABELS = { P1: 'Critical', P2: 'Urgent', P3: 'Standard' };

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function formatETA(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

export default function EmergencyMonitoring() {
  const { ambulances } = useEmergencyVehicles();

  return (
    <div className="flex-1 overflow-auto pb-20 lg:pb-6">
      <TopBar
        title="Emergency Vehicle Monitoring"
        subtitle="Real-time ambulance GPS tracking & Green Corridor management — Thoothukudi"
        emergencyAlerts={ambulances.filter((a) => a.status !== 'Standby').length}
      />

      <div className="p-4 lg:p-6 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              icon: Ambulance, label: 'Active Units', value: ambulances.filter((a) => a.status !== 'Standby').length,
              color: '#ef4444',
            },
            {
              icon: Shield, label: 'Green Corridors', value: ambulances.filter((a) => a.greenCorridorActive).length,
              color: '#22c55e',
            },
            {
              icon: Clock, label: 'Avg ETA', value: `${Math.round(ambulances.reduce((s, a) => s + a.estimatedArrivalTime, 0) / ambulances.length / 60)}m`,
              color: '#0ea5e9',
            },
            {
              icon: Zap, label: 'Signals Synced', value: ambulances.filter((a) => a.greenCorridorActive).length * 4,
              color: '#a855f7',
            },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 rounded-xl" style={{ background: `${color}20` }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <p className="text-[#64748b] text-xs uppercase tracking-wide">{label}</p>
              </div>
              <p className="text-white font-bold text-2xl">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Map */}
          <div className="xl:col-span-3 glass rounded-2xl overflow-hidden" style={{ height: '480px' }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
              <div>
                <p className="text-white font-semibold text-sm">Live Emergency Routes</p>
                <p className="text-[#64748b] text-xs">GPS-tracked ambulances — Thoothukudi city network</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1 text-[#22c55e]">
                  <span className="w-3 h-0.5 bg-[#22c55e] inline-block" /> Green Corridor
                </span>
                <span className="flex items-center gap-1 text-[#0ea5e9]">
                  <span className="w-3 h-0.5 bg-[#0ea5e9] inline-block border-dashed" /> En Route
                </span>
              </div>
            </div>
            <MapContainer
              center={[8.7600, 78.1400]}
              zoom={13}
              style={{ height: 'calc(100% - 57px)', width: '100%' }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="" />
              {ambulances.map((amb) => {
                const decision = makeGreenCorridorDecision(
                  amb.currentLocation.lat, amb.currentLocation.lng,
                  amb.destination.lat, amb.destination.lng,
                  amb.speed, 200
                );
                return (
                  <React.Fragment key={amb.id}>
                    {/* Route line */}
                    <Polyline
                      positions={amb.routePoints.map((p) => [p.lat, p.lng])}
                      color={decision.activateGreenCorridor ? '#22c55e' : '#0ea5e9'}
                      weight={4}
                      dashArray={decision.activateGreenCorridor ? undefined : '10, 6'}
                      opacity={0.85}
                    />
                    {/* Ambulance position */}
                    <CircleMarker
                      center={[amb.currentLocation.lat, amb.currentLocation.lng]}
                      radius={12}
                      fillColor={PRIORITY_COLORS[amb.priority]}
                      color="#fff"
                      weight={3}
                      fillOpacity={1}
                    >
                      <Popup>
                        <div style={{ color: '#f1f5f9', minWidth: 160 }}>
                          <p className="font-bold" style={{ color: PRIORITY_COLORS[amb.priority] }}>
                            🚑 {amb.callSign}
                          </p>
                          <p style={{ fontSize: 11, color: '#94a3b8' }}>ID: {amb.id}</p>
                          <div style={{ marginTop: 8, fontSize: 11 }} className="space-y-1">
                            <p>📍 {amb.currentAddress}</p>
                            <p>🏥 {amb.destinationAddress}</p>
                            <p>⏱ ETA: {formatETA(amb.estimatedArrivalTime)}</p>
                            <p>🚀 Speed: {amb.speed} km/h</p>
                            <p style={{ color: decision.activateGreenCorridor ? '#22c55e' : '#94a3b8' }}>
                              {decision.activateGreenCorridor ? '✅ Green Corridor Active' : '🔄 Standard Route'}
                            </p>
                          </div>
                        </div>
                      </Popup>
                    </CircleMarker>
                    {/* Destination marker */}
                    <CircleMarker
                      center={[amb.destination.lat, amb.destination.lng]}
                      radius={8}
                      fillColor="#a855f7"
                      color="#fff"
                      weight={2}
                      fillOpacity={0.9}
                    >
                      <Popup>
                        <div style={{ color: '#f1f5f9' }}>
                          <p className="font-bold" style={{ color: '#a855f7' }}>🏥 Destination</p>
                          <p style={{ fontSize: 11 }}>{amb.destinationAddress}</p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  </React.Fragment>
                );
              })}
            </MapContainer>
          </div>

          {/* Ambulance Detail Cards */}
          <div className="xl:col-span-2 space-y-4">
            <p className="text-white font-semibold text-sm">Unit Status</p>
            {ambulances.map((amb) => {
              const decision = makeGreenCorridorDecision(
                amb.currentLocation.lat, amb.currentLocation.lng,
                amb.destination.lat, amb.destination.lng,
                amb.speed, 200
              );

              return (
                <div
                  key={amb.id}
                  className={`rounded-2xl p-4 border transition-all card-hover ${
                    decision.activateGreenCorridor
                      ? 'glass-green border-[#22c55e]/40'
                      : 'glass border-[#1e293b]'
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm"
                      style={{ background: PRIORITY_COLORS[amb.priority] }}
                    >
                      {amb.id.split('-')[1]}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-bold text-sm">{amb.id}</p>
                      <p className="text-[#64748b] text-xs truncate">{amb.callSign}</p>
                    </div>
                    <span
                      className="text-xs font-bold px-2 py-1 rounded-lg"
                      style={{
                        color: PRIORITY_COLORS[amb.priority],
                        background: `${PRIORITY_COLORS[amb.priority]}20`,
                      }}
                    >
                      {PRIORITY_LABELS[amb.priority]}
                    </span>
                  </div>

                  {/* Location info */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-start gap-2">
                      <MapPin size={13} className="text-[#0ea5e9] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[#64748b] text-xs">Current Location</p>
                        <p className="text-white text-xs font-medium">{amb.currentAddress}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Navigation size={13} className="text-[#a855f7] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[#64748b] text-xs">Destination</p>
                        <p className="text-white text-xs font-medium">{amb.destinationAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="bg-[#0a1628] rounded-xl p-2 text-center">
                      <p className="text-[#0ea5e9] font-bold text-sm">{formatETA(amb.estimatedArrivalTime)}</p>
                      <p className="text-[#64748b] text-xs">ETA</p>
                    </div>
                    <div className="bg-[#0a1628] rounded-xl p-2 text-center">
                      <p className="text-white font-bold text-sm">{amb.speed}</p>
                      <p className="text-[#64748b] text-xs">km/h</p>
                    </div>
                    <div className="bg-[#0a1628] rounded-xl p-2 text-center">
                      <p className="text-white font-bold text-sm">{amb.distanceRemaining}</p>
                      <p className="text-[#64748b] text-xs">km</p>
                    </div>
                  </div>

                  {/* AI Decision */}
                  <div
                    className={`rounded-xl p-2.5 border text-xs ${
                      decision.activateGreenCorridor
                        ? 'bg-[#22c55e]/10 border-[#22c55e]/30'
                        : 'bg-[#1e293b] border-[#374151]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      {decision.activateGreenCorridor
                        ? <CheckCircle2 size={12} className="text-[#22c55e]" />
                        : <AlertCircle size={12} className="text-[#64748b]" />
                      }
                      <span className={`font-semibold ${decision.activateGreenCorridor ? 'text-[#22c55e]' : 'text-[#64748b]'}`}>
                        {decision.activateGreenCorridor ? 'GREEN CORRIDOR ACTIVE' : 'SIGNAL PRIORITY STATUS'}
                      </span>
                    </div>
                    <p className="text-[#64748b] leading-relaxed">{decision.reason}</p>
                    <div className="flex gap-3 mt-1.5 text-[#94a3b8]">
                      <span>Ta: {decision.ta}s</span>
                      <span>Tc: {decision.tc}s</span>
                      <span>δ: {decision.delta}s</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
