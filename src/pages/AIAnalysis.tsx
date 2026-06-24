import React, { useState, useRef, useEffect } from 'react';
import {
  Bot, Send, Sparkles, User, ChevronRight, Cpu,
  Activity, Copy, Check,
} from 'lucide-react';
import { TopBar } from '../components/layout/TopBar';
import { useTrafficSimulation } from '../hooks/useTrafficSimulation';
import { useEmergencyVehicles } from '../hooks/useEmergencyVehicles';
import { processGraniteQuery } from '../data/graniteEngine';
import type { ChatMessage, AIOutput } from '../types';

const QUICK_PROMPTS = [
  { label: 'Congested Intersections', query: 'Which intersections are congested?' },
  { label: 'Emergency Routes', query: 'Show emergency vehicle routes' },
  { label: 'Traffic Forecast', query: 'Predict traffic for the next hour' },
  { label: 'Eco-Friendly Routes', query: 'Recommend eco-friendly routes' },
];

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 slide-in">
      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0ea5e9] to-[#22c55e] flex items-center justify-center shrink-0">
        <Bot size={16} className="text-white" />
      </div>
      <div className="glass rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1 items-center">
          <div className="w-2 h-2 rounded-full bg-[#0ea5e9] typing-dot" />
          <div className="w-2 h-2 rounded-full bg-[#0ea5e9] typing-dot" />
          <div className="w-2 h-2 rounded-full bg-[#0ea5e9] typing-dot" />
          <span className="text-[#64748b] text-xs ml-2">IBM Granite analyzing...</span>
        </div>
      </div>
    </div>
  );
}

function AIOutputCard({ output }: { output: AIOutput }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(output, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fields = [
    { key: 'location', label: 'Location', color: '#0ea5e9' },
    { key: 'congestion_severity', label: 'Congestion Severity', color: '#eab308' },
    { key: 'traffic_density', label: 'Traffic Density', color: '#f97316' },
    { key: 'ambulance_detected', label: 'Ambulance Detected', color: '#ef4444' },
    { key: 'estimated_arrival_time', label: 'Estimated Arrival', color: '#a855f7' },
    { key: 'lane_clearance_time', label: 'Lane Clearance Time', color: '#06b6d4' },
    { key: 'carbon_risk_level', label: 'Carbon Risk Level', color: '#22c55e' },
    { key: 'recommended_action', label: 'Recommended Action', color: '#0ea5e9' },
    { key: 'alternative_route', label: 'Alternative Route', color: '#22c55e' },
    { key: 'system_status', label: 'System Status', color: '#94a3b8' },
  ] as const;

  return (
    <div className="mt-3 glass border border-[#0ea5e9]/20 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0ea5e9]/10 border-b border-[#0ea5e9]/20">
        <div className="flex items-center gap-2">
          <Cpu size={14} className="text-[#0ea5e9]" />
          <span className="text-[#0ea5e9] text-xs font-bold uppercase tracking-wider">IBM Granite AI Output</span>
        </div>
        <button onClick={handleCopy} className="text-[#64748b] hover:text-[#0ea5e9] transition-colors">
          {copied ? <Check size={14} className="text-[#22c55e]" /> : <Copy size={14} />}
        </button>
      </div>
      <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
        {fields.map(({ key, label, color }) => {
          const val = output[key];
          return (
            <div key={key} className="flex gap-2 text-xs">
              <span className="text-[#64748b] shrink-0 w-36">{label}:</span>
              <span
                className="font-medium break-words"
                style={{ color: typeof val === 'boolean' ? (val ? '#22c55e' : '#ef4444') : color }}
              >
                {typeof val === 'boolean' ? (val ? 'Yes ✓' : 'No') : String(val)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  const formatContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="font-bold text-white">{line.slice(2, -2)}</p>;
      }
      if (line.startsWith('• ')) {
        return <p key={i} className="text-[#94a3b8] pl-2">• {line.slice(2)}</p>;
      }
      if (line.startsWith('🔴') || line.startsWith('🟡') || line.startsWith('🟢') || line.startsWith('♻') || line.startsWith('⛽') || line.startsWith('📊') || line.startsWith('🚑') || line.startsWith('🤖') || line.startsWith('🌍')) {
        return <p key={i} className="text-[#94a3b8]">{line}</p>;
      }
      if (line.trim() === '') return <br key={i} />;
      // Bold inline **text**
      const parts = line.split(/\*\*([^*]+)\*\*/g);
      return (
        <p key={i} className="text-[#94a3b8]">
          {parts.map((part, j) =>
            j % 2 === 1
              ? <span key={j} className="text-white font-semibold">{part}</span>
              : part
          )}
        </p>
      );
    });
  };

  if (isUser) {
    return (
      <div className="flex justify-end gap-3 slide-in">
        <div className="max-w-[80%] glass-blue rounded-2xl rounded-tr-sm px-4 py-3">
          <p className="text-white text-sm">{message.content}</p>
        </div>
        <div className="w-8 h-8 rounded-xl bg-[#1e293b] flex items-center justify-center shrink-0">
          <User size={16} className="text-[#94a3b8]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 slide-in">
      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0ea5e9] to-[#22c55e] flex items-center justify-center shrink-0 glow-blue">
        <Bot size={16} className="text-white" />
      </div>
      <div className="flex-1 max-w-[90%]">
        <div className="glass rounded-2xl rounded-tl-sm px-4 py-3 space-y-1 text-sm">
          {formatContent(message.content)}
        </div>
        {message.aiOutput && <AIOutputCard output={message.aiOutput} />}
      </div>
    </div>
  );
}

export default function AIAnalysis() {
  const { intersections } = useTrafficSimulation();
  const { ambulances } = useEmergencyVehicles();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: `🤖 **IBM Granite AI — Smart Traffic System**\n\nHello! I'm your AI Traffic Management Assistant. I can analyze real-time traffic data across ${12} intersections in Thoothukudi.\n\nAsk me about:\n• Which intersections are congested?\n• Show emergency vehicle routes\n• Predict traffic for the next hour\n• Recommend eco-friendly routes`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (query: string) => {
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await processGraniteQuery(query, intersections, ambulances);
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        aiOutput: response.output,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: '⚠️ AI analysis temporarily unavailable. Please try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-hidden flex flex-col h-screen lg:h-auto">
      <TopBar
        title="AI Traffic Analysis"
        subtitle="Powered by IBM Granite — Watsonx AI Engine"
      />

      <div className="flex-1 overflow-hidden flex flex-col p-4 lg:p-6 gap-4 pb-20 lg:pb-6 min-h-0">
        {/* Quick prompts */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {QUICK_PROMPTS.map(({ label, query }) => (
            <button
              key={label}
              onClick={() => sendMessage(query)}
              disabled={isLoading}
              className="flex items-center gap-2 px-3 py-2.5 glass rounded-xl border border-[#1e293b] hover:border-[#0ea5e9]/40 text-left transition-all group disabled:opacity-50"
            >
              <Sparkles size={13} className="text-[#0ea5e9] shrink-0 group-hover:animate-spin" />
              <span className="text-[#94a3b8] group-hover:text-white text-xs font-medium transition-colors">{label}</span>
              <ChevronRight size={11} className="text-[#64748b] ml-auto shrink-0" />
            </button>
          ))}
        </div>

        {/* Chat area */}
        <div className="flex-1 glass rounded-2xl overflow-hidden flex flex-col min-h-0">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-[#1e293b] shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0ea5e9] to-[#22c55e] flex items-center justify-center glow-blue">
              <Bot size={16} className="text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">IBM Granite AI Assistant</p>
              <p className="text-[#64748b] text-xs">Watsonx Traffic Intelligence Engine</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Activity size={13} className="text-[#22c55e] animate-pulse" />
              <span className="text-[#22c55e] text-xs font-medium">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-[#1e293b] shrink-0">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
                placeholder="Ask about traffic, emergencies, predictions, or eco-routes..."
                className="flex-1 bg-[#0a1628] border border-[#1e293b] rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#4b5563] outline-none focus:border-[#0ea5e9]/50 transition-colors"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={isLoading || !input.trim()}
                className="px-4 py-2.5 bg-gradient-to-r from-[#0ea5e9] to-[#22c55e] rounded-xl text-white font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed glow-blue"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="text-[#4b5563] text-xs mt-2 text-center">
              IBM Granite • Watsonx AI • Real-time IoT Data Integration
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
