import { AlertTriangle, AlertCircle, XCircle } from 'lucide-react';

export function DiagnosticsPanel() {
  return (
    <div className="flex flex-col h-full bg-background font-mono text-xs">
      <div className="flex items-center px-4 py-2 border-b border-border bg-card space-x-4">
        <div className="flex items-center text-red-400 space-x-1 cursor-pointer hover:text-red-300">
          <XCircle className="w-3.5 h-3.5" />
          <span>0 Errors</span>
        </div>
        <div className="flex items-center text-yellow-400 space-x-1 cursor-pointer hover:text-yellow-300">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>0 Warnings</span>
        </div>
        <div className="flex items-center text-blue-400 space-x-1 cursor-pointer hover:text-blue-300">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>1 Info</span>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4 bg-black/20">
        <div className="flex items-start space-x-2 text-blue-400 mb-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Runtime session manager initialized.</div>
            <div className="text-muted-foreground">The studio is waiting for the Aria Runtime to come online.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
