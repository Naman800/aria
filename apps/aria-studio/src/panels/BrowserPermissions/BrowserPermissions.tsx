import { Globe, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';

const DUMMY_PERMISSIONS = [
  { domain: 'youtube.com', permissions: ['READ', 'NAVIGATE', 'CLICK', 'TYPE'] },
  { domain: 'twitter.com', permissions: ['READ', 'NAVIGATE'] },
  { domain: 'mybank.com', permissions: ['DENY_ALL'] }
];

export function BrowserPermissions() {
  const [search, setSearch] = useState('');

  return (
    <div className="flex flex-col h-full bg-background p-4 font-sans text-sm">
      <div className="mb-4 flex items-center space-x-2">
        <ShieldAlert className="w-5 h-5 text-yellow-500" />
        <h2 className="text-lg font-semibold">RBAC Domain Permissions</h2>
      </div>
      <input 
        className="w-full bg-card border border-border rounded px-3 py-1.5 mb-4 outline-none focus:border-primary transition-colors"
        placeholder="Search domains..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      <div className="flex-1 overflow-auto space-y-2">
        {DUMMY_PERMISSIONS.map(p => (
          <div key={p.domain} className="bg-card border border-border rounded p-3 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <span className="font-mono">{p.domain}</span>
            </div>
            <div className="flex space-x-1">
              {p.permissions.includes('DENY_ALL') ? (
                <span className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs flex items-center space-x-1"><XCircle className="w-3 h-3"/><span>DENY_ALL</span></span>
              ) : (
                p.permissions.map(perm => (
                  <span key={perm} className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded text-xs flex items-center space-x-1"><CheckCircle2 className="w-3 h-3"/><span>{perm}</span></span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
