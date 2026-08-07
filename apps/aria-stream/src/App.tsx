import React, { useEffect, useRef, useState } from 'react';
import * as PIXI from 'pixi.js';
import { Live2DModel } from 'pixi-live2d-display/cubism4';
import { AvatarController } from './avatar/AvatarController';

// Fix Shader Max IF Statements warning
PIXI.settings.PRECISION_FRAGMENT = PIXI.PRECISION.HIGH;
(PIXI.settings as any).STRICT_TEXTURE_NUM = false;

Live2DModel.registerTicker(PIXI.Ticker);

export interface StreamParams {
  transparent: boolean;
  bgColor: string;
  fps: number;
  scale: number;
  characterId: string;
  outfitId: string;
  wsUrl: string;
}

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [params] = useState<StreamParams>(() => {
    const search = new URLSearchParams(window.location.search);
    const transparentParam = search.get('transparent');
    const bgParam = search.get('bg');
    const fpsParam = search.get('fps');
    const scaleParam = search.get('scale');
    const charParam = search.get('character') ?? 'alexia';
    const outfitParam = search.get('outfit') ?? 'default';

    const isTransparent = transparentParam === '1' || transparentParam === 'true';
    let bg = '#0f172a';
    if (bgParam) {
      bg = bgParam.startsWith('#') ? bgParam : `#${bgParam}`;
    }

    return {
      transparent: isTransparent,
      bgColor: bg,
      fps: parseInt(fpsParam ?? '60', 10),
      scale: parseFloat(scaleParam ?? '1.0'),
      characterId: charParam,
      outfitId: outfitParam,
      wsUrl: search.get('ws') ?? 'ws://127.0.0.1:4000',
    };
  });

  const appRef = useRef<PIXI.Application | null>(null);
  const modelRef = useRef<Live2DModel | null>(null);
  const avatarControllerRef = useRef<AvatarController>(new AvatarController());
  const wsRef = useRef<WebSocket | null>(null);
  const latestParamsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    let cancelled = false;
    let resizeListener: (() => void) | null = null;
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

    // Helper: Centered scale & position fit
    const fitModel = () => {
      const liveApp = appRef.current;
      const liveModel = modelRef.current;
      if (!liveModel || !liveApp || (liveApp as any).destroyed) return;

      const viewportW = window.innerWidth || 1920;
      const viewportH = window.innerHeight || 1080;

      const rawW = liveModel.width;
      const rawH = liveModel.height;
      const modelW = liveModel.internalModel?.originalWidth || (rawW > 10 ? rawW : 800);
      const modelH = liveModel.internalModel?.originalHeight || (rawH > 10 ? rawH : 1000);

      const scaleX = viewportW / modelW;
      const scaleY = viewportH / modelH;
      const safeScale = Math.min(scaleX, scaleY) * 0.85 * params.scale;

      liveModel.scale.set(safeScale);
      liveModel.x = (viewportW - modelW * safeScale) / 2;
      liveModel.y = (viewportH - modelH * safeScale) / 2;
    };

    const initRendererAndModel = async () => {
      // Step 4: Verify Canvas & DOM attachment
      console.log('[DEBUG] canvas:', canvasEl);
      console.log('[DEBUG] canvas.width:', canvasEl.width, 'canvas.height:', canvasEl.height);
      console.log('[DEBUG] canvas in DOM:', document.body.contains(canvasEl));

      // Create PIXI Application
      const app = new PIXI.Application({
        view: canvasEl,
        resizeTo: window,
        backgroundAlpha: params.transparent ? 0 : 1,
        backgroundColor: params.transparent ? 0x000000 : parseInt(params.bgColor.replace('#', ''), 16),
        antialias: true,
        autoDensity: true,
        resolution: window.devicePixelRatio || 1,
        powerPreference: 'high-performance',
      });

      console.log('[DEBUG] app:', app);
      console.log('[DEBUG] app.stage:', app?.stage);
      console.log('[DEBUG] app.renderer.width:', app.renderer.width, 'app.renderer.height:', app.renderer.height);

      if (cancelled) {
        try { app.destroy(true); } catch (e) {}
        return;
      }

      appRef.current = app;
      app.ticker.maxFPS = params.fps;

      // Model URL construction
      const charCapitalized = params.characterId.charAt(0).toUpperCase() + params.characterId.slice(1);
      const manifestName = `${charCapitalized}.model3.json`;
      const modelUrl = `http://127.0.0.1:4000/assets/live2d/${params.characterId}/${params.outfitId}/${manifestName}`;

      try {
        console.log(`[DEBUG] Loading Live2D model from: ${modelUrl}`);
        const model = await Live2DModel.from(modelUrl, { autoInteract: false });

        console.log('[DEBUG] model:', model);
        console.log('[DEBUG] model.internalModel:', model?.internalModel);

        if (cancelled) {
          try { model.destroy(); } catch (e) {}
          return;
        }

        const currentApp = appRef.current;
        console.log('[DEBUG] currentApp:', currentApp);
        console.log('[DEBUG] currentApp.stage:', currentApp?.stage);

        if (!currentApp || !currentApp.stage || (currentApp as any).destroyed) {
          console.error('[DEBUG FAILURE] currentApp or currentApp.stage is NULL or destroyed!');
          try { model.destroy(); } catch (e) {}
          return;
        }

        // Step 6: Wait for internal model texture readiness if textures are not yet populated
        const internalAny = model.internalModel as any;
        if (!internalAny?.textures || internalAny.textures.length === 0) {
          console.log('[DEBUG] Waiting for model "ready" event for textures...');
          await new Promise((resolve) => {
            model.once('ready', resolve);
            setTimeout(resolve, 500);
          });
        }

        console.log('[DEBUG] model.internalModel.textures:', internalAny?.textures);
        console.log('[DEBUG] textures count:', internalAny?.textures?.length);

        modelRef.current = model;
        avatarControllerRef.current.setModel(model);
        currentApp.stage.addChild(model);

        console.log('APP_OBJECT:', currentApp);
        console.log('APP_STAGE_OBJECT:', currentApp.stage);
        console.log('MODEL_OBJECT:', model);
        console.log('MODEL_INTERNAL:', model.internalModel);
        console.log('MODEL_TEXTURES:', (model.internalModel as any)?.textures);
        console.log('STAGE_CHILDREN_LENGTH:', currentApp.stage.children.length);

        // Wait one render frame for bounds settle
        await new Promise((resolve) => requestAnimationFrame(resolve));

        if (cancelled) return;
        const activeApp = appRef.current;
        if (!activeApp || !activeApp.stage || (activeApp as any).destroyed) return;

        fitModel();

        resizeListener = () => fitModel();
        window.addEventListener('resize', resizeListener);

        // Definition of Done Verification Log
        const textCount = (model.internalModel as any)?.textures?.length ?? 0;
        const stageChildrenCount = activeApp.stage.children.length;

        if (stageChildrenCount === 1 && textCount > 0) {
          console.log('Live2D model rendered successfully.');
        }
      } catch (err: any) {
        console.error('[DEBUG EXCEPTION] Error loading Live2D model:', err);
      }

      // Parameter Ticker
      app.ticker.add((deltaRatio) => {
        if (!modelRef.current || cancelled) return;
        const deltaTime = (1 / 60) * deltaRatio;

        try {
          const coreModel = (modelRef.current as any).internalModel?.coreModel;
          if (coreModel) {
            for (const [id, val] of Object.entries(latestParamsRef.current)) {
              const index = coreModel.getParameterIndex ? coreModel.getParameterIndex(id) : -1;
              if (index >= 0) {
                coreModel.setParameterValueByIndex(index, val);
              }
            }
          }
        } catch (e) {}

        avatarControllerRef.current.update(deltaTime);
      });
    };

    const connectWebSocket = () => {
      if (cancelled) return;
      const ws = new WebSocket(params.wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        if (cancelled) return;
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'live2d:frame' && msg.payload?.parameters) {
            Object.assign(latestParamsRef.current, msg.payload.parameters);
          } else if (msg.type === 'tts:viseme' && msg.payload?.value !== undefined) {
            latestParamsRef.current['ParamMouthOpenY'] = msg.payload.value;
          } else if (msg.type === 'avatar:motion' && msg.payload?.group) {
            if (modelRef.current) {
              try {
                modelRef.current.motion(msg.payload.group, msg.payload.index ?? 0);
              } catch (e) {}
            }
          } else if (msg.type === 'avatar:emotion' && msg.payload?.expressionId) {
            if (modelRef.current) {
              try {
                modelRef.current.expression(msg.payload.expressionId);
              } catch (e) {}
            }
          }
        } catch (e) {}
      };

      ws.onclose = () => {
        if (!cancelled) {
          reconnectTimeout = setTimeout(connectWebSocket, 2000);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    initRendererAndModel();
    connectWebSocket();

    return () => {
      cancelled = true;
      avatarControllerRef.current.dispose();
      if (resizeListener) {
        window.removeEventListener('resize', resizeListener);
        resizeListener = null;
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
      if (wsRef.current) {
        try { wsRef.current.close(); } catch (e) {}
        wsRef.current = null;
      }
      if (modelRef.current) {
        try { modelRef.current.destroy(); } catch (e) {}
        modelRef.current = null;
      }
      if (appRef.current && !(appRef.current as any).destroyed) {
        try { appRef.current.destroy(true, { children: true, texture: false }); } catch (e) {}
        appRef.current = null;
      }
    };
  }, [params]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: params.transparent ? 'transparent' : params.bgColor,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  );
}
