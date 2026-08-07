/**
 * Live2DRenderer — pixi-live2d-display backend
 * =============================================
 * Rendering backend for the desktop avatar overlay using pixi-live2d-display
 * over PIXI.js v7.  Only this file changes; every public interface
 * (IAvatarRenderer, Live2DRendererOptions, AvatarRendererFactory, the overlay
 * WebSocket protocol, and the Runtime) remain untouched.
 *
 * Architecture
 * ------------
 *  1. A PIXI.Application owns the WebGL renderer and the main render ticker.
 *  2. pixi-live2d-display loads the model3.json and drives its own internal
 *     motion/physics/expression pipeline through the same PIXI ticker.
 *  3. The Runtime drives every facial parameter via live2d:frame WebSocket
 *     messages → applyParams().  We merge those into the model on every tick
 *     AFTER pixi-live2d-display's own update so our values win without
 *     fighting the internal motion manager.
 *  4. The 2D placeholder canvas is a separate DOM element so it can never
 *     poison the WebGL canvas (browsers enforce one context type per canvas).
 */

import type { IAvatarRenderer } from './AvatarRenderer';
import * as PIXI from 'pixi.js';
// Cubism4-only build of pixi-live2d-display (matches the CDN SDK).
// This registers the Cubism4 runtime with the pixi-live2d-display plugin.
import { Live2DModel } from 'pixi-live2d-display/cubism4';

// Wire the PIXI ticker so pixi-live2d-display can schedule its own updates.
Live2DModel.registerTicker(PIXI.Ticker);

// ─── Public option type (must stay stable) ───────────────────────────────────

export interface Live2DRendererOptions {
  /** Base URL for all Live2D assets served by the Runtime. */
  assetsBasePath?: string;
  /**
   * "character/outfit" path segment, e.g. "alexia/default" or
   * "hoshino/christmas".  Combined with assetsBasePath to build the full URL.
   */
  modelId?: string;
  /**
   * Filename of the model3.json, e.g. "Alexia.model3.json".
   * Resolved by the overlay from avatar discovery metadata.
   */
  manifestFilename?: string;
  /** When true the PIXI renderer uses a transparent background (alpha = 0). */
  transparent?: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Draw a styled placeholder onto a 2D canvas when the Live2D model fails. */
function renderPlaceholder(
  canvas: HTMLCanvasElement,
  title: string,
  lines: string[],
  transparent: boolean,
): void {
  const w = canvas.width  || 400;
  const h = canvas.height || 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  if (transparent) {
    ctx.clearRect(0, 0, w, h);
  } else {
    ctx.fillStyle = '#0d0117';
    ctx.fillRect(0, 0, w, h);

    // Ambient glow
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 200);
    grad.addColorStop(0, 'rgba(61,0,128,0.2)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // Avatar silhouette outline
  ctx.strokeStyle = transparent ? 'rgba(0,255,0,0.4)' : 'rgba(155,93,229,0.15)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2 - 30, 60, 75, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Icon
  ctx.fillStyle  = transparent ? '#00ff00' : 'rgba(155,93,229,0.25)';
  ctx.font       = 'bold 48px sans-serif';
  ctx.textAlign  = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', w / 2, h / 2 - 30);

  // Title
  ctx.fillStyle = transparent ? '#00ff00' : '#e2e8f0';
  ctx.font      = 'bold 16px monospace';
  ctx.fillText(title, w / 2, h / 2 + 70);

  // Detail lines
  ctx.fillStyle = transparent ? '#00ff00' : '#94a3b8';
  ctx.font      = '12px monospace';
  lines.forEach((line, i) => {
    ctx.fillText(line, w / 2, h / 2 + 95 + i * 18);
  });
}

// ─── Renderer ────────────────────────────────────────────────────────────────

export class Live2DRenderer implements IAvatarRenderer {
  // PIXI
  private app:   PIXI.Application | null = null;
  private model: Live2DModel       | null = null;

  // Separate 2D surface for placeholder messages.
  // CRITICAL: never call getContext('2d') on the WebGL canvas — browsers
  // enforce exclusive context types and subsequent getContext('webgl') will
  // always return null on a canvas that already has a 2d context.
  private placeholderCanvas: HTMLCanvasElement | null = null;

  private container: HTMLDivElement | null = null;

  // Parameters queued before the model is ready; applied on first tick.
  private pendingParams: Record<string, number>  = {};
  // Most recent params received from the Runtime (applied every tick).
  private latestParams:  Record<string, number>  = {};
  private modelReady = false;

  // Resize handler stored so it can be removed on destroy.
  private readonly handleResize: () => void;

  // ── Options ──────────────────────────────────────────────────────────────

  private readonly assetsBasePath: string;
  private readonly modelId:        string;
  private readonly manifestFilename: string;
  private readonly transparent: boolean;

  constructor(options: Live2DRendererOptions = {}) {
    this.assetsBasePath   = options.assetsBasePath   ?? '/assets/live2d';
    this.modelId          = options.modelId          ?? 'alexia/default';
    this.transparent      = options.transparent      ?? true;

    const character = this.modelId.split('/')[0] ?? 'alexia';
    this.manifestFilename = options.manifestFilename ?? `${character}.model3.json`;

    this.handleResize = this.onResize.bind(this);
  }

  /** Test stage for binary isolation: 'circle' | 'sdk_registered' | 'model_normal' */
  static TEST_STAGE: 'circle' | 'sdk_registered' | 'model_normal' = 'model_normal';

  mount(container: HTMLDivElement): void {
    this.container = container;
    container.style.position = 'relative';
    container.style.overflow = 'hidden';

    // ── 1. Placeholder canvas (2D only) ──────────────────────────────────
    const ph = document.createElement('canvas');
    ph.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1;';
    container.appendChild(ph);
    this.placeholderCanvas = ph;
    this.syncPlaceholderSize();

    // Show a loading state immediately (hidden when transparent to prevent loading overlay flicker)
    if (this.transparent) {
      ph.style.display = 'none';
    } else {
      renderPlaceholder(ph, 'Loading Aria…', ['Initializing Live2D renderer…'], this.transparent);
    }

    // ── 2. PIXI Application (WebGL canvas is managed by PIXI) ────────────
    const w = container.clientWidth  || 400;
    const h = container.clientHeight || 600;

    const app = new PIXI.Application({
      width:           w,
      height:          h,
      backgroundAlpha: 0,
      backgroundColor: 0x000000,
      clearBeforeRender: true,
      autoDensity:     true,
      resolution:      window.devicePixelRatio || 1,
    });
    app.renderer.background.alpha = 0;
    app.renderer.background.color = 0x000000;
    this.app = app;

    // Style the PIXI canvas
    const view = app.view as HTMLCanvasElement;
    view.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;background:transparent !important;';
    container.insertBefore(view, ph); // WebGL canvas BELOW placeholder

    // ── 3. Load model ────────────────────────────────────────────────────
    const modelUrl = `${this.assetsBasePath}/${this.modelId}/${this.manifestFilename}`;
    console.log(`[Live2DRenderer] Loading model: ${modelUrl}`);

    this.loadModel(modelUrl).catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[Live2DRenderer] Model load failed:', err);
      this.syncPlaceholderSize();
      if (this.placeholderCanvas) {
        renderPlaceholder(
          this.placeholderCanvas,
          'Model load failed',
          [
            `Error: ${msg}`,
            '',
            `Path: ${this.assetsBasePath}/${this.modelId}/`,
            `File: ${this.manifestFilename}`,
            '',
            'Check Runtime asset discovery logs.',
          ],
          this.transparent,
        );
        this.placeholderCanvas.style.display = 'block';
      }
    });

    window.addEventListener('resize', this.handleResize);
  }

  applyParams(params: Record<string, number>): void {
    if (!this.modelReady) {
      // Buffer until model ready
      Object.assign(this.pendingParams, params);
      return;
    }
    // Merge into latest; the ticker loop will push them to the Core model.
    Object.assign(this.latestParams, params);
  }

  destroy(): void {
    window.removeEventListener('resize', this.handleResize);

    if (this.model) {
      try {
        this.model.destroy();
      } catch (e) {
        // ignore if already destroyed
      }
      this.model = null;
    }

    if (this.app) {
      try {
        const view = this.app.view as HTMLCanvasElement | undefined;
        this.app.destroy(true, { children: true, texture: true, baseTexture: true });
        if (view && view.parentNode) {
          view.parentNode.removeChild(view);
        }
      } catch (e) {
        // ignore
      }
      this.app = null;
    }

    if (this.placeholderCanvas && this.container?.contains(this.placeholderCanvas)) {
      this.container.removeChild(this.placeholderCanvas);
    }
    this.placeholderCanvas = null;

    this.container   = null;
    this.modelReady  = false;
    this.pendingParams = {};
    this.latestParams  = {};
  }

  // ── Private ──────────────────────────────────────────────────────────────

  private async loadModel(url: string): Promise<void> {
    const model = await Live2DModel.from(url, {
      // Let Runtime drive all interaction; disable built-in hit-test responses.
      autoInteract: false,
    });

    if (!this.app || !this.container) {
      // Renderer was destroyed while loading
      model.destroy();
      return;
    }

    this.model = model;
    this.app.stage.addChild(model);
    this.fitModelToView();

    // ── Enforce clearColor(0,0,0,0) state after every render pass ───────
    // Live2D Cubism mask rendering mutates gl.clearColor to (1,1,1,1) offscreen.
    // Enforce (0,0,0,0) at LOW priority tick so Chromium compositor swapchain
    // receives a transparent clearColor parameter at frame presentation.
    this.app.ticker.add(() => {
      const renderer = this.app?.renderer as PIXI.Renderer | undefined;
      if (renderer?.gl) {
        renderer.gl.clearColor(0, 0, 0, 0);
      }
    }, this, PIXI.UPDATE_PRIORITY.LOW - 100);

    // ── Parameter override ticker ────────────────────────────────────────
    // Register AFTER the model's own update so our params win every frame.
    // pixi-live2d-display uses PIXI.Ticker.shared at normal priority; we
    // use LOW priority so we run after the model update.
    this.app.ticker.add(this.parameterTick, this, PIXI.UPDATE_PRIORITY.LOW);

    // ── Flush pending params ─────────────────────────────────────────────
    this.modelReady = true;
    if (Object.keys(this.pendingParams).length > 0) {
      Object.assign(this.latestParams, this.pendingParams);
      this.pendingParams = {};
    }

    // ── Hide placeholder ─────────────────────────────────────────────────
    if (this.placeholderCanvas) {
      this.placeholderCanvas.style.display = 'none';
    }

    console.log('[Live2DRenderer] Model initialized successfully OK');
  }

  /**
   * Push the latest Runtime parameter map to the Cubism Core model.
   * Runs every frame at LOW priority (after pixi-live2d-display's own update).
   * This ensures Runtime-driven values (blink, breath, lip-sync, etc.) are
   * applied on top of whatever the internal motion manager may have set.
   */
  private parameterTick = (): void => {
    const params = this.latestParams;
    if (!this.model || Object.keys(params).length === 0) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const coreModel = (this.model as any).internalModel?.coreModel;
    if (!coreModel) return;

    for (const [id, value] of Object.entries(params)) {
      try {
        coreModel.setParameterValueById(id, value);
      } catch (_) {
        // Param not in this model — skip silently (different avatars have
        // different parameter sets).
      }
    }
  };

  /** Scale and position the model to fill the view, bottom-anchored. */
  private fitModelToView(): void {
    const model = this.model;
    const app   = this.app;
    if (!model || !app) return;

    const { width: vw, height: vh } = app.screen;

    // Centre horizontally, align to bottom of screen
    model.anchor.set(0.5, 1.0);
    model.x = vw / 2;
    model.y = vh;

    // Safe bounds check to prevent astronomical scale factors when raw bounds are 0 or 1
    const rawW = model.width;
    const rawH = model.height;
    const originalW = model.internalModel?.originalWidth || (rawW > 10 ? rawW : 800);
    const originalH = model.internalModel?.originalHeight || (rawH > 10 ? rawH : 1000);
    const scaleX = vw / originalW;
    const scaleY = vh / originalH;
    model.scale.set(Math.min(scaleX, scaleY) * 0.85);
  }

  private syncPlaceholderSize(): void {
    const ph = this.placeholderCanvas;
    const ct = this.container;
    if (!ph || !ct) return;
    ph.width  = ct.clientWidth  || 400;
    ph.height = ct.clientHeight || 600;
  }

  private onResize(): void {
    const ct = this.container;
    const app = this.app;
    if (!ct || !app) return;

    const w = ct.clientWidth  || 400;
    const h = ct.clientHeight || 600;

    app.renderer.resize(w, h);
    if (app.renderer.background) {
      app.renderer.background.alpha = this.transparent ? 0 : 1;
    }
    this.syncPlaceholderSize();
    this.fitModelToView();
  }
}

if (typeof window !== 'undefined') {
  (window as any).Live2DRenderer = Live2DRenderer;
}
