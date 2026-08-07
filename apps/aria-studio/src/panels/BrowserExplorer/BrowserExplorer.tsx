import { LayoutTemplate, AppWindow, FileText } from 'lucide-react';
import { useState } from 'react';

const BROWSER_TREE = [
  { id: 'session-yt', name: 'Session: YouTube (Authenticated)', icon: <AppWindow className="w-4 h-4 text-red-400" />, children: [
    { id: 'tab-1', name: 'YouTube Studio Dashboard', icon: <LayoutTemplate className="w-4 h-4 text-muted-foreground" /> },
    { id: 'tab-2', name: 'Live Chat Popout', icon: <FileText className="w-4 h-4 text-muted-foreground" /> }
  ]},
  { id: 'session-research', name: 'Session: Incognito Research', icon: <AppWindow className="w-4 h-4 text-blue-400" />, children: [
    { id: 'tab-3', name: 'Wikipedia: Quantum Physics', icon: <FileText className="w-4 h-4 text-muted-foreground" /> }
  ]}
];

function ExplorerNode({ node, depth = 0 }: { node: any, depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div 
        className="flex items-center space-x-2 hover:bg-white/5 py-1 px-2 cursor-pointer select-none text-muted-foreground hover:text-foreground"
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="shrink-0">{node.icon}</span>
        <span className="truncate">{node.name}</span>
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children!.map((child: any) => <ExplorerNode key={child.id} node={child} depth={depth + 1} />)}
        </div>
      )}
    </div>
  );
}

export function BrowserExplorer() {
  return (
    <div className="flex flex-col h-full bg-transparent text-sm">
      <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50">
        Browser Instances
      </div>
      <div className="py-2">
        {BROWSER_TREE.map(node => <ExplorerNode key={node.id} node={node} />)}
      </div>
    </div>
  );
}
