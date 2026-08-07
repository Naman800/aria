import { Activity, Clock, Cpu, Network } from 'lucide-react';
import { useState, useEffect } from 'react';
import { sessionManager } from '../../core/runtime/SessionManager';

export function HealthDashboard() {
  const [latency, setLatency] = useState(0);

  useEffect(() => {
    // In a real app, this would subscribe to runtime.health events
    const interval = setInterval(() => {
      if (sessionManager.getState() === 'CONNECTED') {
        setLatency(12 + Math.floor(Math.random() * 5));
      } else {
        setLatency(0);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-2 gap-6 w-full max-w-4xl mx-auto mt-8">
      
      <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center justify-center shadow-lg">
        <Activity className="w-8 h-8 text-primary mb-4" />
        <div className="text-3xl font-light">{latency > 0 ? '99.9%' : '0%'}</div>
        <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">Uptime</div>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center justify-center shadow-lg">
        <Network className="w-8 h-8 text-blue-400 mb-4" />
        <div className="text-3xl font-light font-mono">{latency > 0 ? `${latency}ms` : '---'}</div>
        <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">Ping (WS)</div>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center justify-center shadow-lg">
        <Cpu className="w-8 h-8 text-yellow-400 mb-4" />
        <div className="text-3xl font-light font-mono">{latency > 0 ? '14.2%' : '---'}</div>
        <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">Runtime CPU</div>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center justify-center shadow-lg">
        <Clock className="w-8 h-8 text-green-400 mb-4" />
        <div className="text-3xl font-light font-mono">{latency > 0 ? '450ms' : '---'}</div>
        <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">LLM Latency (TTFT)</div>
      </div>

    </div>
  );
}
