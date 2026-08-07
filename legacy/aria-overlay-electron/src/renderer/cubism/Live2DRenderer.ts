import * as PIXI from 'pixi.js';
import { Live2DModel } from 'pixi-live2d-display/cubism4';
import { MotionController } from './MotionController';
import { ExpressionController } from './ExpressionController';
import { LipSyncController } from './LipSyncController';
import { PhysicsController } from './PhysicsController';
import { BlinkController } from './BlinkController';

Live2DModel.registerTicker(PIXI.Ticker);

export interface AvatarLoadOptions {
  characterId: string;
  outfitId: string;
  manifestFilename?: string;
  assetsBasePath?: string;
}

export class Live2DRenderer {
  private app: PIXI.Application;
  private container: PIXI.Container;
  private model: Live2DModel | null = null;
  private isLoaded: boolean = false;
  private currentCharacter: string = '';
  private currentOutfit: string = '';

  public motionController: MotionController;
  public expressionController: ExpressionController;
  public lipSyncController: LipSyncController;
  public physicsController: PhysicsController;
  public blinkController: BlinkController;

  private latestParams: Record<string, number> = {};

  constructor(app: PIXI.Application) {
    console.log('[Live2DRenderer] Initializing Live2DRenderer with PIXI Application...');
    console.log(`[Live2DRenderer] PIXI Canvas width: ${app.view.width}, height: ${app.view.height}, resolution: ${app.renderer.resolution}`);

    this.app = app;
    this.container = new PIXI.Container();
    this.app.stage.addChild(this.container);

    this.motionController = new MotionController();
    this.expressionController = new ExpressionController();
    this.lipSyncController = new LipSyncController();
    this.physicsController = new PhysicsController();
    this.blinkController = new BlinkController();

    // Configure clear color to transparent after render pass
    this.app.ticker.add(() => {
      const renderer = this.app?.renderer as PIXI.Renderer | undefined;
      if (renderer?.gl) {
        renderer.gl.clearColor(0, 0, 0, 0);
      }
    }, this, PIXI.UPDATE_PRIORITY.LOW - 100);

    this.app.ticker.add(this.onTick, this, PIXI.UPDATE_PRIORITY.LOW);
    console.log('[Live2DRenderer] Animation ticker registered successfully.');
  }

  public async loadAvatar(options: AvatarLoadOptions): Promise<void> {
    this.currentCharacter = options.characterId;
    this.currentOutfit = options.outfitId;
    const basePath = options.assetsBasePath ?? 'http://127.0.0.1:4000/assets/live2d';
    const manifestName = options.manifestFilename ?? `${options.characterId.charAt(0).toUpperCase() + options.characterId.slice(1)}.model3.json`;
    const modelUrl = `${basePath}/${options.characterId}/${options.outfitId}/${manifestName}`;

    console.log(`[Live2DRenderer] Loading Live2D Model URL: ${modelUrl}`);

    if (this.model) {
      console.log('[Live2DRenderer] Destroying previous Live2D model instance...');
      this.container.removeChild(this.model);
      this.model.destroy();
      this.model = null;
    }

    try {
      if (!(window as any).Live2DCubismCore) {
        console.warn('[Live2DRenderer] window.Live2DCubismCore is missing! Live2DModel.from() requires Live2DCubismCore.');
      } else {
        const ver = (window as any).Live2DCubismCore?.Version?.csmGetVersion ? (window as any).Live2DCubismCore.Version.csmGetVersion() : 'unknown';
        console.log(`[Live2DRenderer] Live2DCubismCore SDK active. Version: ${ver}`);
      }

      console.log(`[Live2DRenderer] Fetching Cubism 4 model & textures from ${modelUrl}...`);
      const model = await Live2DModel.from(modelUrl, { autoInteract: false });

      this.model = model;
      this.container.addChild(model);
      this.fitModelToView();

      this.isLoaded = true;
      console.log(`[Live2DRenderer] Model loaded successfully! Textures & meshes bounds: ${model.width}x${model.height}`);
    } catch (err: any) {
      console.error(`[Live2DRenderer] ERROR: Failed to load Live2D model from ${modelUrl}:`, err);
    }
  }

  private fitModelToView(): void {
    if (!this.model) return;
    const canvasWidth = 400;
    const canvasHeight = 600;

    const scaleX = canvasWidth / this.model.width;
    const scaleY = canvasHeight / this.model.height;
    const scale = Math.min(scaleX, scaleY) * 0.9;

    this.model.scale.set(scale);
    this.model.x = (canvasWidth - this.model.width * scale) / 2;
    this.model.y = (canvasHeight - this.model.height * scale) / 2;
    console.log(`[Live2DRenderer] Fit model to view: scale=${scale.toFixed(3)}, position=(${this.model.x.toFixed(1)}, ${this.model.y.toFixed(1)})`);
  }

  public playMotion(group: string, index: number = 0): void {
    this.motionController.playMotion(group, index);
    if (this.model) {
      try {
        this.model.motion(group, index);
      } catch (e) {
        console.warn(`[Live2DRenderer] Motion ${group}[${index}] notice:`, e);
      }
    }
  }

  public changeExpression(expressionId: string): void {
    this.expressionController.setExpression(expressionId);
    if (this.model) {
      try {
        this.model.expression(expressionId);
      } catch (e) {
        console.warn(`[Live2DRenderer] Expression ${expressionId} notice:`, e);
      }
    }
  }

  public updateParameters(params: Record<string, number>): void {
    Object.assign(this.latestParams, params);
  }

  public setLipSync(value: number): void {
    this.lipSyncController.setTargetMouthOpen(value);
    this.latestParams['ParamMouthOpenY'] = value;
  }

  public setBlink(enabled: boolean): void {}
  public setPhysics(enabled: boolean): void {}

  private onTick(deltaRatio: number): void {
    if (!this.isLoaded || !this.model) return;

    const deltaTime = (1 / 60) * deltaRatio;

    // 1. Update internal controllers
    const eyeBlink = this.blinkController.update(deltaTime);
    const mouthOpen = this.lipSyncController.update(deltaTime);

    if (this.latestParams['ParamMouthOpenY'] === undefined) {
      this.latestParams['ParamMouthOpenY'] = mouthOpen;
    }
    if (this.latestParams['ParamEyeLOpen'] === undefined) {
      this.latestParams['ParamEyeLOpen'] = eyeBlink;
      this.latestParams['ParamEyeROpen'] = eyeBlink;
    }

    // 2. Drive Live2D Core Model parameters
    try {
      const coreModel = (this.model as any).internalModel?.coreModel;
      if (coreModel) {
        for (const [id, val] of Object.entries(this.latestParams)) {
          const paramIndex = coreModel.getParameterIndex ? coreModel.getParameterIndex(id) : -1;
          if (paramIndex >= 0) {
            coreModel.setParameterValueByIndex(paramIndex, val);
          }
        }
      }

      // Continuously call model.update
      this.model.update(deltaTime * 1000);
    } catch (e) {
      // Ignore ticker parameter errors
    }
  }
}
