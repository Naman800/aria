import { useEffect, useRef, useState, useCallback } from 'react';
import { Live2DRenderer, PixiSkinRenderer, IAvatarRenderer } from '@aria/avatar-renderer';

interface Outfit {
  id: string;
  name: string;
  description?: string;
  modelFile?: string;
}

interface DiscoveredAvatar {
  id: string;
  name: string;
  role: string;
  category: string;
  description: string;
  outfits: Outfit[];
}

export function Live2DCharacterPanel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<IAvatarRenderer | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const [wsState, setWsState] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [companionMode, setCompanionMode] = useState<'idle' | 'streaming'>('idle');
  const [frameCount, setFrameCount] = useState(0);
  const [fps, setFps] = useState(0);
  
  // Discovered avatars from backend
  const [discoveredAvatars, setDiscoveredAvatars] = useState<DiscoveredAvatar[]>([]);
  const discoveredAvatarsRef = useRef<DiscoveredAvatar[]>([]);

  // Selected avatar state
  const [rendererKey, setRendererKey] = useState<'live2d' | 'pixi'>('live2d');
  const [characterId, setCharacterId] = useState<string>('alexia');
  const [outfitId, setOutfitId] = useState<string>('default');

  // Control options state
  const [alwaysOnTop, setAlwaysOnTop] = useState(true);
  const [clickThrough, setClickThrough] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  
  // Track if user manually changed selection
  const userOverrideRef = useRef<boolean>(false);
  
  // Keep refs up-to-date for WebSocket callback
  const currentRendererKeyRef = useRef<'live2d' | 'pixi'>('live2d');
  const currentCharacterIdRef = useRef<string>('alexia');
  const currentOutfitIdRef = useRef<string>('default');

  // Helper to mount/remount preview renderer
  const mountRenderer = useCallback((renderer: 'live2d' | 'pixi', char: string, outfit: string) => {
    if (!showPreview || !containerRef.current) {
      if (rendererRef.current) {
        rendererRef.current.destroy();
        rendererRef.current = null;
      }
      setRendererKey(renderer);
      setCharacterId(char);
      setOutfitId(outfit);
      return;
    }

    if (renderer === 'live2d' && discoveredAvatarsRef.current.length === 0) {
      setRendererKey(renderer);
      setCharacterId(char);
      setOutfitId(outfit);
      return;
    }
    
    // Clean up existing renderer
    if (rendererRef.current) {
      rendererRef.current.destroy();
      rendererRef.current = null;
    }
    
    // Create new renderer
    let rInstance: IAvatarRenderer;
    if (renderer === 'pixi') {
      rInstance = new PixiSkinRenderer();
    } else {
      const charMeta = discoveredAvatarsRef.current.find(av => av.id === char);
      const outfitMeta = charMeta?.outfits.find(o => o.id === outfit);
      const manifestFilename = outfitMeta?.modelFile;

      rInstance = new Live2DRenderer({
        assetsBasePath: 'http://localhost:4000/assets/live2d',
        modelId: `${char}/${outfit}`,
        manifestFilename: manifestFilename,
        transparent: false,
      });
    }
    
    rendererRef.current = rInstance;
    rInstance.mount(containerRef.current);
    
    currentRendererKeyRef.current = renderer;
    currentCharacterIdRef.current = char;
    currentOutfitIdRef.current = outfit;
    
    setRendererKey(renderer);
    setCharacterId(char);
    setOutfitId(outfit);
  }, [showPreview]);

  // Handle manual user selection (sends switch message to runtime)
  const handleAvatarChange = (value: string) => {
    userOverrideRef.current = true;
    
    if (value === 'pixi') {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'avatar:switch',
          renderer: 'pixi',
          character: 'alexia',
          outfit: 'default'
        }));
      }
      mountRenderer('pixi', 'alexia', 'default');
    } else {
      const [char, outfit] = value.split(':');
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'avatar:switch',
          renderer: 'live2d',
          character: char,
          outfit: outfit
        }));
      }
      mountRenderer('live2d', char, outfit);
    }
  };

  // Sync preview mount state
  useEffect(() => {
    mountRenderer(rendererKey, characterId, outfitId);
    return () => {
      if (rendererRef.current) {
        rendererRef.current.destroy();
        rendererRef.current = null;
      }
    };
  }, [showPreview, discoveredAvatars, mountRenderer]);

  // Controls triggers
  const handleToggleAlwaysOnTop = () => {
    const nextVal = !alwaysOnTop;
    setAlwaysOnTop(nextVal);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'overlay:always_on_top',
        value: nextVal
      }));
    }
  };

  const handleToggleClickThrough = () => {
    const nextVal = !clickThrough;
    setClickThrough(nextVal);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'overlay:click_through',
        value: nextVal
      }));
    }
  };

  const handleRestartOverlay = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'overlay:restart'
      }));
    }
  };

  // FPS Ticker
  const frameRef = useRef(0);
  const lastFpsRef = useRef(performance.now());
  const incrementFrame = useCallback(() => {
    frameRef.current++;
    setFrameCount(c => c + 1);
    const now = performance.now();
    if (now - lastFpsRef.current >= 1000) {
      setFps(Math.round(frameRef.current * 1000 / (now - lastFpsRef.current)));
      frameRef.current = 0;
      lastFpsRef.current = now;
    }
  }, []);

  // WebSocket Connection
  useEffect(() => {
    let destroyed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let ws: WebSocket | null = null;

    function connect() {
      if (destroyed) return;
      setWsState('connecting');
      ws = new WebSocket('ws://localhost:4000');
      wsRef.current = ws;

      ws.onopen = () => {
        if (!destroyed) setWsState('connected');
      };

      ws.onmessage = (e) => {
        if (destroyed) return;
        try {
          const msg = JSON.parse(e.data as string);
          if (msg.type === 'runtime:mode' && msg.mode) {
            setCompanionMode(msg.mode);
          } else if (msg.type === 'avatar:discovery' && msg.avatars) {
            setDiscoveredAvatars(msg.avatars);
            discoveredAvatarsRef.current = msg.avatars;
          } else if (msg.type === 'avatar:config' && msg.config) {
            const { renderer, character, outfit } = msg.config;
            // Only auto-switch if user hasn't manually overridden the renderer in UI
            if (!userOverrideRef.current) {
              if (renderer !== currentRendererKeyRef.current || character !== currentCharacterIdRef.current || outfit !== currentOutfitIdRef.current) {
                mountRenderer(renderer, character, outfit);
              }
            }
          } else if (msg.type === 'live2d:frame' && msg.params) {
            if (rendererRef.current) {
              rendererRef.current.applyParams(msg.params);
            }
            incrementFrame();
          }
        } catch { /* ignore malformed messages */ }
      };

      ws.onclose = () => {
        if (!destroyed) {
          setWsState('disconnected');
          reconnectTimer = setTimeout(connect, 3000);
        }
      };

      ws.onerror = () => { ws?.close(); };
    }

    connect();

    return () => {
      destroyed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
      wsRef.current = null;
    };
  }, [mountRenderer, incrementFrame]);

  const statusColor = wsState === 'connected'
    ? '#22c55e' : wsState === 'connecting'
    ? '#f59e0b' : '#6b7280';
  const statusLabel = wsState === 'connected'
    ? 'LIVE' : wsState === 'connecting'
    ? 'CONNECTING' : 'OFFLINE';

  // Group discovered avatars by category for dropdown grouping
  const categories: Record<string, DiscoveredAvatar[]> = {};
  discoveredAvatars.forEach(av => {
    const cat = av.category || 'Production';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(av);
  });

  const activeValue = rendererKey === 'pixi' ? 'pixi' : `${characterId}:${outfitId}`;// Find dynamic metadata labels
  const currentAvatarMeta = discoveredAvatars.find(av => av.id === characterId);
  const activeRendererLabel = rendererKey === 'live2d'
    ? `Aria - ${currentAvatarMeta?.name || characterId.charAt(0).toUpperCase() + characterId.slice(1)} (${outfitId})`
    : 'Aria - Pixi Debug';

  const badgeIcon = rendererKey === 'pixi'
    ? '🛠 Debug'
    : currentAvatarMeta?.role === 'Default'
    ? '⭐ Default'
    : '🎉 Special Event';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0d0117' }}>
      
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 14px',
        borderBottom: '1px solid rgba(155,93,229,0.18)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 600, fontFamily: 'sans-serif' }}>
            {activeRendererLabel}
          </span>
          
          <span style={{
            fontSize: 9, color: '#9b5de5', background: 'rgba(155,93,229,0.1)',
            padding: '2px 6px', borderRadius: 3, fontFamily: 'monospace',
            border: '1px solid rgba(155,93,229,0.2)',
          }}>
            {badgeIcon}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11, fontFamily: 'monospace' }}>
          <button
            onClick={() => {
              if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                const nextMode = companionMode === 'streaming' ? 'idle' : 'streaming';
                wsRef.current.send(JSON.stringify({ type: 'mode:switch', mode: nextMode }));
              }
            }}
            style={{
              background: companionMode === 'streaming' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)',
              border: companionMode === 'streaming' ? '1px solid #ef4444' : '1px solid #22c55e',
              borderRadius: '4px',
              color: companionMode === 'streaming' ? '#f87171' : '#4ade80',
              padding: '4px 10px',
              fontSize: '10px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'monospace',
            }}
          >
            {companionMode === 'streaming' ? '⏹ Stop Streaming' : '▶ Start Streaming'}
          </button>

          <span style={{ color: '#6b7280' }}>{frameCount} frames</span>
          <span style={{ color: '#9b5de5' }}>{fps} fps</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%', background: statusColor,
              boxShadow: wsState === 'connected' ? ('0 0 6px ' + statusColor) : 'none',
            }} />
            <span style={{ color: statusColor }}>{statusLabel}</span>
          </div>
        </div>
      </div>

      {/* Main Control Panel Body */}
      <div style={{ flex: 1, padding: '20px', display: 'flex', gap: '20px', overflowY: 'auto' }}>
        
        {/* Left Side: Avatar & Overlay Controls */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div style={{
            background: 'rgba(155,93,229,0.05)',
            border: '1px solid rgba(155,93,229,0.15)',
            borderRadius: '8px',
            padding: '15px',
          }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#e2e8f0', fontFamily: 'sans-serif' }}>
              Performer Selection
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label style={{ fontSize: '11px', color: '#9b5de5', fontFamily: 'monospace' }}>CHARACTER & OUTFIT</label>
              <select
                value={activeValue}
                onChange={(e) => handleAvatarChange(e.target.value)}
                style={{
                  background: 'rgba(155,93,229,0.12)',
                  border: '1px solid rgba(155,93,229,0.3)',
                  borderRadius: '4px',
                  color: '#e2e8f0',
                  fontSize: '12px',
                  padding: '6px 10px',
                  outline: 'none',
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                {Object.entries(categories).map(([catName, avList]) => (
                  <optgroup key={catName} label={catName}>
                    {avList.map(av => 
                      av.outfits.map(outfit => (
                        <option key={`${av.id}:${outfit.id}`} value={`${av.id}:${outfit.id}`}>
                          {av.id === 'alexia' && outfit.id === 'default' ? '⭐ ' : av.role === 'Special' ? '🎉 ' : ''}
                          {av.name} — {outfit.name}
                        </option>
                      ))
                    )}
                  </optgroup>
                ))}
                <optgroup label="Debug">
                  <option value="pixi">🛠 Pixi Debug Skin</option>
                </optgroup>
              </select>
            </div>
          </div>

          <div style={{
            background: 'rgba(155,93,229,0.05)',
            border: '1px solid rgba(155,93,229,0.15)',
            borderRadius: '8px',
            padding: '15px',
          }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#e2e8f0', fontFamily: 'sans-serif' }}>
              Overlay Controls
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#c084fc', fontSize: '12px', cursor: 'pointer', fontFamily: 'sans-serif' }}>
                <input
                  type="checkbox"
                  checked={alwaysOnTop}
                  onChange={handleToggleAlwaysOnTop}
                  style={{ cursor: 'pointer' }}
                />
                Always on Top
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#c084fc', fontSize: '12px', cursor: 'pointer', fontFamily: 'sans-serif' }}>
                <input
                  type="checkbox"
                  checked={clickThrough}
                  onChange={handleToggleClickThrough}
                  style={{ cursor: 'pointer' }}
                />
                Click Through (Input Passthrough)
              </label>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  onClick={handleRestartOverlay}
                  style={{
                    flex: 1,
                    background: 'rgba(155,93,229,0.25)',
                    border: '1px solid #9b5de5',
                    borderRadius: '4px',
                    color: '#e2e8f0',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '8px',
                    cursor: 'pointer',
                    outline: 'none',
                    fontFamily: 'monospace',
                  }}
                >
                  🔄 Restart Overlay
                </button>

                <button
                  onClick={() => setShowPreview(!showPreview)}
                  style={{
                    flex: 1,
                    background: showPreview ? 'rgba(34,197,94,0.2)' : 'rgba(155,93,229,0.1)',
                    border: showPreview ? '1px solid #22c55e' : '1px solid rgba(155,93,229,0.3)',
                    borderRadius: '4px',
                    color: showPreview ? '#4ade80' : '#c084fc',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '8px',
                    cursor: 'pointer',
                    outline: 'none',
                    fontFamily: 'monospace',
                  }}
                >
                  👁️ {showPreview ? 'Hide Preview' : 'Show Preview'}
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Local Preview Panel (Optional) */}
        {showPreview && (
          <div style={{
            width: '320px',
            border: '1px solid rgba(155,93,229,0.18)',
            borderRadius: '8px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            background: '#07010f',
          }}>
            <div style={{
              background: 'rgba(155,93,229,0.1)',
              padding: '6px 12px',
              borderBottom: '1px solid rgba(155,93,229,0.18)',
              fontSize: '11px',
              color: '#e2e8f0',
              fontFamily: 'monospace',
              display: 'flex',
              justifyContent: 'space-between',
            }}>
              <span>Local Renderer Preview</span>
              <span style={{ color: '#22c55e' }}>● ACTIVE</span>
            </div>
            <div ref={containerRef} style={{ flex: 1, overflow: 'hidden', position: 'relative' }} />
          </div>
        )}

      </div>

      {/* Offline hint when disconnected */}
      {wsState !== 'connected' && (
        <div style={{
          padding: '5px 14px', fontSize: 10, color: '#4b5563',
          borderTop: '1px solid rgba(155,93,229,0.08)', flexShrink: 0, fontFamily: 'monospace',
        }}>
          Waiting for runtime on ws://localhost:4000 — run pnpm start
        </div>
      )}

    </div>
  );
}
