import { Video, Scan } from 'lucide-react';

export function LiveFramePreview() {
  return (
    <div className="flex flex-col h-full bg-background p-4 font-sans text-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Video className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-semibold">Live Perception Feed</h2>
          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded text-xs animate-pulse">2 FPS</span>
        </div>
      </div>
      <div className="flex-1 border border-border rounded-lg bg-black flex items-center justify-center relative overflow-hidden">
        {/* Mocking the video feed with a placeholder */}
        <div className="text-muted-foreground flex flex-col items-center">
          <Scan className="w-12 h-12 mb-2 opacity-50" />
          <span>Awaiting Frame Buffer...</span>
        </div>
        {/* Mock ROI overlay */}
        <div className="absolute border-2 border-red-500 bg-red-500/10 pointer-events-none" style={{ top: '30%', left: '40%', width: '20%', height: '20%' }}>
          <div className="absolute -top-5 left-0 text-red-500 text-xs font-mono bg-black/50 px-1">ROI: Chat</div>
        </div>
      </div>
    </div>
  );
}
