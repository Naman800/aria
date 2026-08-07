import { Crown, Mic2, AlertOctagon } from 'lucide-react';
import { useState } from 'react';

export function AuthorityDashboard() {
  const [authority, setAuthority] = useState<'CREATOR' | 'STREAM' | 'OVERRIDE'>('CREATOR');

  return (
    <div className="flex flex-col h-full bg-background p-6 font-sans text-sm items-center justify-center space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Authority Management</h2>
        <p className="text-muted-foreground">Control who drives the production.</p>
      </div>

      <div className="flex space-x-6">
        {/* Creator Authority */}
        <div className={`flex flex-col items-center p-6 border-2 rounded-xl transition-all ${authority === 'CREATOR' ? 'border-primary bg-primary/10 scale-105' : 'border-border/50 opacity-50'}`}>
          <Crown className="w-12 h-12 mb-4 text-primary" />
          <h3 className="font-bold text-lg">Creator Authority</h3>
          <p className="text-xs text-muted-foreground mt-2 text-center max-w-[200px]">Aria is idle. Creator handles business and production.</p>
          <button 
            onClick={() => setAuthority('CREATOR')}
            className="mt-4 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded font-bold"
          >
            Assert Control
          </button>
        </div>

        {/* Stream Authority */}
        <div className={`flex flex-col items-center p-6 border-2 rounded-xl transition-all ${authority === 'STREAM' ? 'border-green-500 bg-green-500/10 scale-105' : 'border-border/50 opacity-50'}`}>
          <Mic2 className="w-12 h-12 mb-4 text-green-500" />
          <h3 className="font-bold text-lg">Stream Authority</h3>
          <p className="text-xs text-muted-foreground mt-2 text-center max-w-[200px]">Aria is performing and exploring autonomously.</p>
          <button 
            onClick={() => setAuthority('STREAM')}
            className="mt-4 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded font-bold"
          >
            Handover to Aria
          </button>
        </div>

        {/* Creator Override */}
        <div className={`flex flex-col items-center p-6 border-2 rounded-xl transition-all ${authority === 'OVERRIDE' ? 'border-red-500 bg-red-500/10 scale-105' : 'border-border/50 opacity-50'}`}>
          <AlertOctagon className="w-12 h-12 mb-4 text-red-500" />
          <h3 className="font-bold text-lg">Creator Override</h3>
          <p className="text-xs text-muted-foreground mt-2 text-center max-w-[200px]">Physical interrupt active. Aria is paused.</p>
          <button 
            onClick={() => setAuthority('OVERRIDE')}
            className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded font-bold"
          >
            Trigger Interrupt
          </button>
        </div>
      </div>
    </div>
  );
}
