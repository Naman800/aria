import { MonitorSmartphone, Cpu, MemoryStick } from 'lucide-react';

export function ComputerExplorer() {
  return (
    <div className="flex flex-col h-full bg-transparent text-sm">
      <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50 flex items-center space-x-2">
        <MonitorSmartphone className="w-4 h-4" />
        <span>Computer State</span>
      </div>
      <div className="py-2 px-4 space-y-3 text-muted-foreground">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Cpu className="w-4 h-4" />
            <span>CPU Usage</span>
          </div>
          <span className="text-foreground">12%</span>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <MemoryStick className="w-4 h-4" />
            <span>Memory (Aria isolated)</span>
          </div>
          <span className="text-foreground">2.4 GB</span>
        </div>
        <div className="pt-2 border-t border-border/50 text-xs">
          <span className="text-green-400">●</span> Workspace Sandboxed
        </div>
      </div>
    </div>
  );
}
