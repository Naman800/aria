import { AlertTriangle, PowerOff } from 'lucide-react';
import { useState } from 'react';

export function EmergencyControls() {
  const [stopped, setStopped] = useState(false);

  return (
    <div className="flex flex-col h-full bg-background p-4 font-sans text-sm items-center justify-center relative">
      <div className="absolute top-4 left-4 flex items-center space-x-2">
        <AlertTriangle className="w-5 h-5 text-red-500" />
        <h2 className="text-lg font-semibold">Emergency Override System</h2>
      </div>
      
      <button 
        onClick={() => setStopped(true)}
        disabled={stopped}
        className={`w-64 h-64 rounded-full flex flex-col items-center justify-center space-y-4 shadow-2xl transition-all ${stopped ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed scale-95 shadow-none border-4 border-zinc-700' : 'bg-red-600 hover:bg-red-500 text-white hover:scale-105 hover:shadow-red-500/50 border-8 border-red-700'}`}
      >
        <PowerOff className={`w-24 h-24 ${stopped ? 'opacity-50' : 'animate-pulse'}`} />
        <span className="text-2xl font-black tracking-widest">{stopped ? 'SYSTEM HALTED' : 'KILL SWITCH'}</span>
      </button>

      {!stopped && (
        <p className="mt-8 text-muted-foreground">Press physical hardware hotkey <kbd className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono">CTRL+ALT+PAUSE</kbd> for instant cutoff.</p>
      )}
    </div>
  );
}
