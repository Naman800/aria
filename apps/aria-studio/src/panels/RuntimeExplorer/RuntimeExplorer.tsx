import { ChevronRight, ChevronDown, Cpu, Box, Database, Sparkles, Video, Mic, Monitor } from 'lucide-react';
import { useState } from 'react';

type TreeNode = {
  id: string;
  name: string;
  icon: React.ReactNode;
  children?: TreeNode[];
};

const RUNTIME_TOPOLOGY: TreeNode[] = [
  {
    id: 'runtime', name: 'Aria Runtime v1.0.0', icon: <Cpu className="w-4 h-4 text-primary" />, children: [
      { id: 'memory', name: 'Memory System', icon: <Database className="w-4 h-4 text-blue-400" />, children: [
        { id: 'mem-core', name: 'Core Database (Vector)', icon: <Database className="w-4 h-4 text-muted-foreground" /> },
        { id: 'mem-viewer', name: 'Viewer Graph', icon: <Database className="w-4 h-4 text-muted-foreground" /> }
      ]},
      { id: 'ai', name: 'AI Director', icon: <Sparkles className="w-4 h-4 text-yellow-400" />, children: [
        { id: 'llm-openai', name: 'OpenAI Provider', icon: <Box className="w-4 h-4 text-muted-foreground" /> },
        { id: 'llm-gemini', name: 'Gemini Provider', icon: <Box className="w-4 h-4 text-muted-foreground" /> }
      ]},
      { id: 'speech', name: 'Speech Synthesis', icon: <Mic className="w-4 h-4 text-green-400" />, children: [
        { id: 'tts-eleven', name: 'ElevenLabs', icon: <Box className="w-4 h-4 text-muted-foreground" /> }
      ]},
      { id: 'animation', name: 'Animation System', icon: <Video className="w-4 h-4 text-purple-400" />, children: [
        { id: 'live2d', name: 'Live2D Core', icon: <Box className="w-4 h-4 text-muted-foreground" /> },
        { id: 'model-alexia', name: 'Alexia_V1.moc3', icon: <Box className="w-4 h-4 text-muted-foreground" /> }
      ]},
      { id: 'streaming', name: 'Streaming Integration', icon: <Monitor className="w-4 h-4 text-red-400" />, children: [
        { id: 'stream-obs', name: 'OBS WebSockets', icon: <Box className="w-4 h-4 text-muted-foreground" /> },
        { id: 'stream-twitch', name: 'Twitch PubSub', icon: <Box className="w-4 h-4 text-muted-foreground" /> }
      ]}
    ]
  }
];

function TreeItem({ node, depth = 0 }: { node: TreeNode, depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div 
        className="flex items-center space-x-1 hover:bg-white/5 py-1 px-2 cursor-pointer select-none text-muted-foreground hover:text-foreground"
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="w-4 h-4 flex items-center justify-center shrink-0">
          {hasChildren ? (
            expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />
          ) : null}
        </span>
        <span className="shrink-0">{node.icon}</span>
        <span className="truncate">{node.name}</span>
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children!.map(child => <TreeItem key={child.id} node={child} depth={depth + 1} />)}
        </div>
      )}
    </div>
  );
}

export function RuntimeExplorer() {
  return (
    <div className="flex flex-col h-full bg-transparent text-sm">
      <div className="py-2">
        {RUNTIME_TOPOLOGY.map(node => <TreeItem key={node.id} node={node} />)}
      </div>
    </div>
  );
}
