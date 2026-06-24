import React, { useState, useEffect } from 'react';
import {
  Zap, Shield, Settings,
  AlertTriangle, CheckCircle2, RotateCcw,
} from 'lucide-react';
import { TopBar } from '../components/layout/TopBar';
import type { TrafficSignal, SignalMode, SignalState } from '../types';
import { INITIAL_SIGNALS } from '../data/simulatedData';

const MODE_COLORS: Record<SignalMode, string> = {
  manual: '#eab308',
  ai: '#0ea5e9',
  emergency: '#ef4444',
};

const MODE_LABELS: Record<SignalMode, string> = {
  manual: 'Manual',
  ai: 'AI Auto',
  emergency: 'Emergency Override',
};

const STATE_LABEL: Record<SignalState, string> = {
  red: 'STOP',
  yellow: 'CAUTION',
  green: 'GO',
};

function SignalLight({ state }: { state: SignalState }) {
  return (
    <div className="flex flex-col items-center gap-1.5 bg-[#0a1628] rounded-xl p-2 border border-[#1e293b]">
      {(['red', 'yellow', 'green'] as SignalState[]).map((s) => (
        <div
          key={s}
          className={`w-6 h-6 rounded-full transition-all duration-300 ${state === s ? `signal-${s}` : 'bg-[#1e293b]'}`}
        />
      ))}
    </div>
  );
}

function SignalCard({
  signal,
  onModeChange,
  onToggle,
}: {
  signal: TrafficSignal;
  onModeChange: (id: string, mode: SignalMode) => void;
  onToggle: (id: string) => void;
}) {
  const [timer, setTimer] = useState(signal.timer);

  useEffect(() => {
    setTimer(signal.timer);
  }, [signal.timer]);

  useEffect(() => {
    const id = setInterval(() => {
      setTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [signal.id, signal.currentState]);

  const timerPercent = (timer / Math.max(1, signal.timer)) * 100;

  return (
    <div
      className={`glass card-hover rounded-2xl p-4 border transition-all ${
        signal.greenCorridorActive
          ? 'border-[#22c55e]/40 glass-green'
          : signal.mode === 'emergency'
          ? 'border-[#ef4444]/40 glass-red'
          : 'border-[#1e293b]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <p className="text-white font-bold text-sm truncate">{signal.intersectionName}</p>
          <p className="text-[#64748b] text-xs">{signal.id}</p>
        </div>
        <SignalLight state={signal.currentState} />
      </div>

      {/* Timer ring */}
      <div className="flex items-center gap-3 mb-3">
        <div className="relative w-14 h-14 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="22" fill="none" stroke="#1e293b" strokeWidth="4" />
            <circle
              cx="28" cy="28" r="22" fill="none"
              stroke={signal.currentState === 'green' ? '#22c55e' : signal.currentState === 'yellow' ? '#eab308' : '#ef4444'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 22}`}
              strokeDashoffset={`${2 * Math.PI * 22 * (1 - timerPercent / 100)}`}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-white font-bold text-sm leading-none">{timer}</span>
            <span className="text-[#64748b] text-xs">sec</span>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-[#64748b]">Signal</span>
            <span
              className="font-bold uppercase"
              style={{
                color: signal.currentState === 'green' ? '#22c55e'
                  : signal.currentState === 'yellow' ? '#eab308'
                  : '#ef4444',
              }}
            >
              {STATE_LABEL[signal.currentState]}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[#64748b]">Vehicles</span>
            <span className="text-white font-semibold">{signal.vehicleCount}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[#64748b]">Wait</span>
            <span className="text-[#eab308] font-semibold">{signal.waitingTime}s</span>
          </div>
        </div>
      </div>

      {/* Mode selector */}
      <div className="flex gap-1 mb-3">
        {(['manual', 'ai', 'emergency'] as SignalMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => onModeChange(signal.id, mode)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
              signal.mode === mode
                ? 'text-white'
                : 'text-[#64748b] bg-[#0a1628] hover:text-[#94a3b8]'
            }`}
            style={signal.mode === mode ? { background: `${MODE_COLORS[mode]}30`, color: MODE_COLORS[mode] } : {}}
          >
            {mode === 'manual' ? 'Manual' : mode === 'ai' ? 'AI' : 'Emerg.'}
          </button>
        ))}
      </div>

      {/* Green corridor */}
      {signal.greenCorridorActive && (
        <div className="corridor-sweep rounded-lg px-2 py-1.5 mb-2 border border-[#22c55e]/30">
          <p className="text-[#22c55e] text-xs font-bold text-center">⚡ GREEN CORRIDOR ACTIVE</p>
        </div>
      )}

      {/* Control button */}
      <button
        onClick={() => onToggle(signal.id)}
        className={`w-full py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
          signal.mode === 'emergency'
            ? 'bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/30 hover:bg-[#ef4444]/30'
            : signal.mode === 'ai'
            ? 'bg-[#0ea5e9]/20 text-[#0ea5e9] border border-[#0ea5e9]/30 hover:bg-[#0ea5e9]/30'
            : 'bg-[#eab308]/20 text-[#eab308] border border-[#eab308]/30 hover:bg-[#eab308]/30'
        }`}
      >
        {signal.mode === 'emergency' ? <AlertTriangle size={13} />
          : signal.mode === 'ai' ? <Zap size={13} />
          : <Settings size={13} />}
        {MODE_LABELS[signal.mode]}
      </button>
    </div>
  );
}

export default function SignalControl() {
  const [signals, setSignals] = useState<TrafficSignal[]>(INITIAL_SIGNALS);
  const [globalMode, setGlobalMode] = useState<'ai' | 'manual' | 'emergency' | null>(null);

  // Auto-cycle signal states
  useEffect(() => {
    const id = setInterval(() => {
      setSignals((prev) =>
        prev.map((sig) => {
          const newTimer = sig.timer - 3;
          if (newTimer <= 0) {
            const nextState: SignalState =
              sig.currentState === 'red' ? 'green'
              : sig.currentState === 'green' ? 'yellow'
              : 'red';
            const nextTimer = nextState === 'green' ? 45 : nextState === 'yellow' ? 8 : 30;
            return { ...sig, currentState: nextState, timer: nextTimer };
          }
          return { ...sig, timer: newTimer, vehicleCount: Math.max(10, sig.vehicleCount + Math.floor((Math.random() - 0.5) * 20)) };
        })
      );
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const handleModeChange = (id: string, mode: SignalMode) => {
    setSignals((prev) =>
      prev.map((s) => (s.id === id ? { ...s, mode } : s))
    );
  };

  const handleToggle = (id: string) => {
    setSignals((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next: SignalState = s.currentState === 'red' ? 'green' : s.currentState === 'green' ? 'yellow' : 'red';
        return { ...s, currentState: next, timer: next === 'green' ? 45 : next === 'yellow' ? 8 : 30 };
      })
    );
  };

  const applyGlobalMode = (mode: SignalMode) => {
    setGlobalMode(mode === 'ai' ? 'ai' : mode === 'emergency' ? 'emergency' : 'manual');
    setSignals((prev) => prev.map((s) => ({ ...s, mode })));
  };

  const resetAll = () => {
    setGlobalMode(null);
    setSignals(INITIAL_SIGNALS);
  };

  const greenCount = signals.filter((s) => s.currentState === 'green').length;
  const redCount = signals.filter((s) => s.currentState === 'red').length;
  const emergencyCount = signals.filter((s) => s.mode === 'emergency').length;
  const corridorCount = signals.filter((s) => s.greenCorridorActive).length;

  return (
    <div className="flex-1 overflow-auto pb-20 lg:pb-6">
      <TopBar
        title="Traffic Signal Control"
        subtitle="Real-time signal management & emergency override"
      />

      <div className="p-4 lg:p-6 space-y-6">
        {/* Summary stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { icon: CheckCircle2, label: 'Green Signals', value: greenCount, color: '#22c55e' },
            { icon: AlertTriangle, label: 'Red Signals', value: redCount, color: '#ef4444' },
            { icon: Shield, label: 'Emergency Mode', value: emergencyCount, color: '#ef4444' },
            { icon: Zap, label: 'Green Corridors', value: corridorCount, color: '#22c55e' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Icon size={16} style={{ color }} />
                <p className="text-[#64748b] text-xs">{label}</p>
              </div>
              <p className="text-white font-bold text-2xl">{value}</p>
            </div>
          ))}
        </div>

        {/* Global controls */}
        <div className="glass rounded-2xl p-4">
          <p className="text-white font-semibold text-sm mb-3">Global Control Panel</p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => applyGlobalMode('ai')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                globalMode === 'ai'
                  ? 'bg-[#0ea5e9] text-white glow-blue'
                  : 'bg-[#0ea5e9]/20 text-[#0ea5e9] border border-[#0ea5e9]/30 hover:bg-[#0ea5e9]/30'
              }`}
            >
              <Zap size={15} /> AI Auto-Optimize All
            </button>
            <button
              onClick={() => applyGlobalMode('manual')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                globalMode === 'manual'
                  ? 'bg-[#eab308] text-[#0a1628]'
                  : 'bg-[#eab308]/20 text-[#eab308] border border-[#eab308]/30 hover:bg-[#eab308]/30'
              }`}
            >
              <Settings size={15} /> Manual Mode All
            </button>
            <button
              onClick={() => applyGlobalMode('emergency')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                globalMode === 'emergency'
                  ? 'bg-[#ef4444] text-white emergency-glow'
                  : 'bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/30 hover:bg-[#ef4444]/30'
              }`}
            >
              <AlertTriangle size={15} /> Emergency Override All
            </button>
            <button
              onClick={resetAll}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1e293b] text-[#94a3b8] border border-[#374151] hover:border-[#64748b] transition-all ml-auto"
            >
              <RotateCcw size={15} /> Reset All
            </button>
          </div>
        </div>

        {/* Signal grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {signals.map((signal) => (
            <SignalCard
              key={signal.id}
              signal={signal}
              onModeChange={handleModeChange}
              onToggle={handleToggle}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
