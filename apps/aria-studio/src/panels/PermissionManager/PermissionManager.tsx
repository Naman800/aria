import { ShieldCheck, FolderLock } from 'lucide-react';

const MOCK_SANDBOX = [
  { path: 'C:\\Aria_Workspace\\Assets', access: 'Read/Write' },
  { path: 'C:\\Users\\Creator\\Documents', access: 'BLOCKED' },
  { path: 'C:\\Aria_Workspace\\Downloads', access: 'Read/Write' }
];

export function PermissionManager() {
  return (
    <div className="flex flex-col h-full bg-background p-4 font-sans text-sm">
      <div className="mb-4 flex items-center space-x-2">
        <ShieldCheck className="w-5 h-5 text-green-500" />
        <h2 className="text-lg font-semibold">Sandbox Permission Engine</h2>
      </div>
      <div className="flex-1 overflow-auto border border-border rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/50 text-muted-foreground text-xs uppercase border-b border-border">
              <th className="py-2 px-4 font-medium">Logical Path</th>
              <th className="py-2 px-4 font-medium">Access Level</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_SANDBOX.map((s, i) => (
              <tr key={i} className="border-b border-border/50 hover:bg-white/5">
                <td className="py-3 px-4 font-mono text-muted-foreground flex items-center space-x-2">
                  <FolderLock className="w-4 h-4" />
                  <span>{s.path}</span>
                </td>
                <td className="py-3 px-4">
                  {s.access === 'BLOCKED' ? (
                    <span className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs font-bold">BLOCKED</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded text-xs">{s.access}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
