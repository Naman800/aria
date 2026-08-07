import { Eye, Monitor, AppWindow } from 'lucide-react';

const MOCK_WINDOWS = [
  { id: 'win-1', title: 'OBS Studio 30.0.0', type: 'app', focused: false },
  { id: 'win-2', title: 'Minecraft 1.20.4', type: 'game', focused: true },
  { id: 'win-3', title: 'Discord', type: 'app', focused: false }
];

export function VisionExplorer() {
  return (
    <div className="flex flex-col h-full bg-transparent text-sm">
      <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50 flex items-center space-x-2">
        <Eye className="w-4 h-4" />
        <span>Perception Targets</span>
      </div>
      <div className="py-2 px-2 space-y-1">
        <div className="flex items-center space-x-2 p-1.5 hover:bg-white/5 cursor-pointer rounded">
          <Monitor className="w-4 h-4 text-blue-400" />
          <span className="text-foreground font-medium">Display 1 (Primary)</span>
        </div>
        <div className="pl-6 space-y-1">
          {MOCK_WINDOWS.map(win => (
            <div key={win.id} className={`flex items-center space-x-2 p-1.5 hover:bg-white/5 cursor-pointer rounded ${win.focused ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}>
              <AppWindow className="w-4 h-4" />
              <span className="truncate">{win.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
