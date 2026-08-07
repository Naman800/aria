import { useState, useEffect } from 'react';
import { workspacePersistence } from '../../core/workspace/WorkspacePersistenceService';
import { CommandPalette } from '../../shared/components/CommandPalette';
import { sessionManager, SessionState } from '../runtime/SessionManager';
import { studioEventBus } from '../runtime/StudioEventBus';
import { AriaStudioEvent } from '../runtime/EventRegistry';
import { 
  Activity, 
  Box, 
  MessageSquare, 
  Settings, 
  Database,
  TerminalSquare
} from 'lucide-react';
import { EventConsole } from '../../panels/EventConsole/EventConsole';
import { DiagnosticsPanel } from '../../panels/Diagnostics/DiagnosticsPanel';
import { RequestInspector } from '../../panels/RequestInspector/RequestInspector';
import { RuntimeExplorer } from '../../panels/RuntimeExplorer/RuntimeExplorer';
import { HealthDashboard } from '../../panels/HealthDashboard/HealthDashboard';
import { BrowserExplorer } from '../../panels/BrowserExplorer/BrowserExplorer';
import { BrowserPermissions } from '../../panels/BrowserPermissions/BrowserPermissions';
import { AutomationQueue } from '../../panels/AutomationQueue/AutomationQueue';
import { VisionExplorer } from '../../panels/VisionExplorer/VisionExplorer';
import { LiveFramePreview } from '../../panels/LiveFramePreview/LiveFramePreview';
import { SceneInspector } from '../../panels/SceneInspector/SceneInspector';
import { ComputerExplorer } from '../../panels/ComputerExplorer/ComputerExplorer';
import { PermissionManager } from '../../panels/PermissionManager/PermissionManager';
import { EmergencyControls } from '../../panels/EmergencyControls/EmergencyControls';
import { AuthorityDashboard } from '../../panels/AuthorityDashboard/AuthorityDashboard';
import { Live2DCharacterPanel } from '../../panels/Live2DCharacter/Live2DCharacterPanel';

export function WorkbenchShell() {
  const [layout] = useState(() => workspacePersistence.loadLayout());
  const [sessionState, setSessionState] = useState<SessionState>(sessionManager.getState());
  
  // Persist layout on change
  useEffect(() => {
    const timer = setTimeout(() => workspacePersistence.saveLayout(layout), 500);
    return () => clearTimeout(timer);
  }, [layout]);

  // Connect and monitor Runtime Session
  useEffect(() => {
    sessionManager.connect();
    
    const unsub = studioEventBus.subscribeAll((event: AriaStudioEvent) => {
      if (event.type === 'runtime.status_change') {
        setSessionState(event.payload.state);
      }
    });

    return () => {
      unsub();
      sessionManager.disconnect();
    };
  }, []);

  const getStatusColor = () => {
    switch (sessionState) {
      case 'CONNECTED': return 'bg-green-500';
      case 'CONNECTING': 
      case 'RECONNECTING': 
      case 'AUTHENTICATING': return 'bg-yellow-500 animate-pulse';
      default: return 'bg-red-500';
    }
  };

  const [activeBottomTab, setActiveBottomTab] = useState<'terminal' | 'problems' | 'events' | 'network' | 'permissions' | 'queue' | 'vision-preview' | 'scene-history' | 'sandbox-permissions' | 'emergency-controls' | 'authority-dashboard' | 'live2d-avatar'>('live2d-avatar');

  const renderBottomPanel = () => {
    switch (activeBottomTab) {
      case 'events': return <EventConsole />;
      case 'problems': return <DiagnosticsPanel />;
      case 'network': return <RequestInspector />;
      case 'permissions': return <BrowserPermissions />;
      case 'queue': return <AutomationQueue />;
      case 'vision-preview': return <LiveFramePreview />;
      case 'scene-history': return <SceneInspector />;
      case 'sandbox-permissions': return <PermissionManager />;
      case 'emergency-controls': return <EmergencyControls />;
      case 'authority-dashboard': return <AuthorityDashboard />;
      case 'live2d-avatar': return <Live2DCharacterPanel />;
      case 'terminal': 
      default:
        return (
          <div className="flex-1 overflow-auto p-4 font-mono text-xs text-muted-foreground bg-black/20">
            <div>&gt; Studio initialized.</div>
            <div>&gt; Waiting for Runtime connection...</div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-screen bg-background text-foreground overflow-hidden font-sans">
      
      {/* Activity Bar (Far Left) */}
      <div className="w-14 bg-card border-r border-border flex flex-col items-center py-4 space-y-6 z-10 shadow-lg">
        <button className="p-2 rounded-lg bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground transition-all">
          <Activity className="w-6 h-6" />
        </button>
        <button className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-all">
          <Database className="w-6 h-6" />
        </button>
        <button className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-all">
          <MessageSquare className="w-6 h-6" />
        </button>
        <div className="flex-1" />
        <button className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-all">
          <Box className="w-6 h-6" />
        </button>
        <button className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-all">
          <Settings className="w-6 h-6" />
        </button>
      </div>

      {/* Main Split Layout */}
      <div className="flex flex-1 flex-col overflow-hidden">
        
        {/* Top/Center Row */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Sidebar */}
          <div 
            className="bg-card/50 border-r border-border overflow-y-auto flex flex-col"
            style={{ width: layout.sidebarWidth }}
          >
            <div className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50">
              Explorer
            </div>
            <div className="flex-1 overflow-auto flex flex-col">
              <RuntimeExplorer />
              <div className="h-px bg-border my-2" />
              <BrowserExplorer />
              <div className="h-px bg-border my-2" />
              <VisionExplorer />
              <div className="h-px bg-border my-2" />
              <ComputerExplorer />
            </div>
          </div>

          {/* Main Editor Area */}
          <div className="flex-1 bg-background flex flex-col relative overflow-hidden shadow-inner">
            <div className="h-10 bg-card border-b border-border flex items-center px-2 space-x-1 shadow-sm z-10">
              <div className="px-4 py-1.5 bg-background border-t-2 border-t-primary text-sm font-medium rounded-t shadow-sm">
                Runtime Dashboard
              </div>
            </div>
            <div className="flex-1 overflow-auto p-8">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-light tracking-tight text-white/90">Aria Studio</h1>
                <p className="text-muted-foreground">Production Control Center</p>
              </div>
              <HealthDashboard />
            </div>
          </div>
        </div>

        {/* Bottom Panel */}
        <div 
          className="bg-card border-t border-border flex flex-col relative z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.5)]"
          style={{ height: layout.bottomPanelHeight }}
        >
          <div className="h-9 flex items-center px-4 space-x-4 border-b border-border/50 select-none">
            <button 
              onClick={() => setActiveBottomTab('events')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'events' ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>EVENT CONSOLE</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('problems')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'problems' ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>PROBLEMS</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('network')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'network' ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>NETWORK</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('permissions')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'permissions' ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>PERMISSIONS</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('queue')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'queue' ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>AUTOMATION QUEUE</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('vision-preview')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'vision-preview' ? 'text-purple-400 border-purple-400' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>VISION PREVIEW</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('scene-history')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'scene-history' ? 'text-indigo-400 border-indigo-400' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>SCENE HISTORY</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('sandbox-permissions')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'sandbox-permissions' ? 'text-green-400 border-green-400' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>SANDBOX</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('emergency-controls')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'emergency-controls' ? 'text-red-500 border-red-500' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>EMERGENCY</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('live2d-avatar')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'live2d-avatar' ? 'text-purple-400 border-purple-400' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>✦ LIVE AVATAR</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('authority-dashboard')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'authority-dashboard' ? 'text-blue-400 border-blue-400' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <span>AUTHORITY</span>
            </button>
            <button 
              onClick={() => setActiveBottomTab('terminal')}
              className={`text-xs font-medium h-full flex items-center space-x-2 border-b-2 transition-colors ${activeBottomTab === 'terminal' ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}
            >
              <TerminalSquare className="w-4 h-4" />
              <span>TERMINAL</span>
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            {renderBottomPanel()}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-6 bg-primary text-primary-foreground flex items-center px-4 text-xs font-medium justify-between z-30 shadow-lg select-none">
        <div className="flex space-x-4 items-center">
          <button 
            className="flex items-center hover:bg-white/10 px-2 py-0.5 rounded transition-colors"
            onClick={() => sessionState === 'DISCONNECTED' ? sessionManager.connect() : sessionManager.disconnect()}
          >
            <div className={`w-2 h-2 rounded-full mr-2 ${getStatusColor()}`} /> 
            {sessionState}
          </button>
        </div>
        <div className="flex space-x-4 items-center">
          <span className="hover:bg-white/10 px-2 py-0.5 rounded cursor-pointer transition-colors">Aria v1.0.0</span>
          <span className="hover:bg-white/10 px-2 py-0.5 rounded cursor-pointer transition-colors">Layout: Default</span>
        </div>
      </div>

      {/* Modals */}
      <CommandPalette />
    </div>
  );
}
