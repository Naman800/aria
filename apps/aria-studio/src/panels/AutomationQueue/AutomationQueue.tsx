import { ListOrdered, PlayCircle, Clock } from 'lucide-react';

const DUMMY_QUEUE = [
  { id: 't1', name: 'ScheduleStreamTask', priority: 'High', status: 'Running', time: '12s' },
  { id: 't2', name: 'SearchWebTask', priority: 'Normal', status: 'Pending', time: '---' },
  { id: 't3', name: 'ReadWikipedia', priority: 'Background', status: 'Pending', time: '---' }
];

export function AutomationQueue() {
  return (
    <div className="flex flex-col h-full bg-background p-4 font-sans text-sm">
      <div className="mb-4 flex items-center space-x-2">
        <ListOrdered className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold">Browser Task Queue</h2>
      </div>
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
            <tr>
              <th className="px-4 py-2 font-medium">Task</th>
              <th className="px-4 py-2 font-medium">Priority</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {DUMMY_QUEUE.map(task => (
              <tr key={task.id} className="hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 font-mono">{task.name}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs ${task.priority === 'High' ? 'bg-red-500/20 text-red-400' : task.priority === 'Normal' ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-500/20 text-gray-400'}`}>
                    {task.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {task.status === 'Running' ? (
                    <span className="flex items-center text-green-400 space-x-1"><PlayCircle className="w-3.5 h-3.5 animate-pulse"/><span>Running</span></span>
                  ) : (
                    <span className="flex items-center text-muted-foreground space-x-1"><Clock className="w-3.5 h-3.5"/><span>Pending</span></span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground font-mono">{task.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
