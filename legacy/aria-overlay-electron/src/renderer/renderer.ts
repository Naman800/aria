import * as PIXI from 'pixi.js';
import { Live2DRenderer } from './cubism/Live2DRenderer';

export class RendererApp {
  public app: PIXI.Application;
  public l2dRenderer: Live2DRenderer;

  constructor(containerElement: HTMLElement) {
    console.log('[RendererApp] Creating WebGL canvas element and initializing PIXI.Application...');

    this.app = new PIXI.Application({
      width: 400,
      height: 600,
      backgroundAlpha: 0,
      backgroundColor: 0x000000,
      clearBeforeRender: true,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1
    });

    this.app.renderer.background.alpha = 0;

    const view = this.app.view as HTMLCanvasElement;
    view.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;background:transparent !important;';
    containerElement.appendChild(view);

    const gl = (this.app.renderer as PIXI.Renderer).gl;
    if (gl) {
      console.log(`[RendererApp] WebGL Context initialized successfully. Vendor: ${gl.getParameter(gl.VENDOR)}, Renderer: ${gl.getParameter(gl.RENDERER)}`);
    } else {
      console.error('[RendererApp] ERROR: Failed to acquire WebGL context!');
    }

    this.l2dRenderer = new Live2DRenderer(this.app);
  }

  public async init(): Promise<void> {
    const modelUrlPath = 'http://127.0.0.1:4000/assets/live2d/alexia/default/Alexia.model3.json';
    console.log(`[RendererApp] Loading initial Live2D Alexia model from: ${modelUrlPath}`);

    await this.l2dRenderer.loadAvatar({
      characterId: 'alexia',
      outfitId: 'default',
      manifestFilename: 'Alexia.model3.json',
      assetsBasePath: 'http://127.0.0.1:4000/assets/live2d'
    });
  }
}
