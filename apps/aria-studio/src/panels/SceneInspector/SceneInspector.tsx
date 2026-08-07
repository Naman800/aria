import { LayoutDashboard, Clock } from 'lucide-react';

const MOCK_SCENES = [
  { time: '14:22:10', scene: 'Desktop Idle', duration: '5m' },
  { time: '14:27:15', scene: 'OBS Studio Active', duration: '12s' },
  { time: '14:27:27', scene: 'Minecraft Gameplay', duration: 'Running' }
];

export function SceneInspector() {
  return (
    <div className="flex flex-col h-full bg-background p-4 font-sans text-sm">
      <div className="mb-4 flex items-center space-x-2">
        <LayoutDashboard className="w-5 h-5 text-indigo-400" />
        <h2 className="text-lg font-semibold">Scene History</h2>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-muted-foreground border-b border-border">
              <th className="py-2 px-4 font-medium">Timestamp</th>
              <th className="py-2 px-4 font-medium">Scene Detection</th>
              <th className="py-2 px-4 font-medium">Duration</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_SCENES.map((s, i) => (
              <tr key={i} className="border-b border-border/50 hover:bg-white/5">
                <td className="py-2 px-4 font-mono text-muted-foreground">{s.time}</td>
                <td className="py-2 px-4 font-medium text-foreground">{s.scene}</td>
                <td className="py-2 px-4 text-muted-foreground">
                  {s.duration === 'Running' ? <span className="text-green-400 animate-pulse flex items-center space-x-1"><Clock className="w-3 h-3"/><span>Active</span></span> : s.duration}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
