import * as PIXI from 'pixi.js';
import type { IAvatarRenderer } from './AvatarRenderer';

/**
 * PixiSkinRenderer - custom PixiJS avatar created in Sprint 18.
 *
 * Renders Aria as a stylised 2D anime character using PixiJS graphics
 * primitives. Preserved as an optional debug skin / fallback renderer.
 * No external model files required.
 *
 * Activate: VITE_AVATAR_RENDERER=pixi
 */

export type Live2DParams = Record<string, number | undefined>;

// ─── Avatar Builder ───────────────────────────────────────────────────────────

function buildAvatar(app: PIXI.Application) {
  const W = app.screen.width;
  const H = app.screen.height;
  const root = new PIXI.Container();
  root.x = W / 2;
  root.y = H / 2 - 10;
  app.stage.addChild(root);

  // Body + neck + collar
  const body = new PIXI.Graphics();
  body.beginFill(0x1a0533); body.drawRoundedRect(-55, 100, 110, 120, 20); body.endFill();
  body.beginFill(0xf0c8c0); body.drawRoundedRect(-14, 88, 28, 26, 8); body.endFill();
  body.beginFill(0x9b5de5); body.drawRoundedRect(-55, 100, 110, 28, 16); body.endFill();
  root.addChild(body);

  // Hair (back layer)
  const hair = new PIXI.Graphics();
  hair.beginFill(0x2d0040);
  hair.drawRoundedRect(-72, -85, 28, 160, 12);
  hair.drawRoundedRect(44, -85, 28, 160, 12);
  hair.drawEllipse(0, -40, 72, 90);
  hair.endFill();
  root.addChild(hair);

  // Head face
  const head = new PIXI.Graphics();
  head.beginFill(0xf2ccc4); head.drawEllipse(0, 0, 68, 80); head.endFill();
  head.beginFill(0xf8ddd7, 0.4); head.drawEllipse(0, 28, 30, 28); head.endFill();
  root.addChild(head);

  // Bangs (front hair)
  const bangs = new PIXI.Graphics();
  bangs.beginFill(0x2d0040);
  bangs.drawRoundedRect(-68, -90, 136, 42, 18);
  bangs.drawRoundedRect(-68, -72, 48, 40, 14);
  bangs.endFill();
  bangs.beginFill(0x3d0060, 0.8); bangs.drawRoundedRect(20, -72, 48, 36, 10); bangs.endFill();
  root.addChild(bangs);

  // Eye whites
  const leftEyeWhite = new PIXI.Graphics();
  leftEyeWhite.beginFill(0xffffff); leftEyeWhite.drawEllipse(-24, -12, 18, 14); leftEyeWhite.endFill();
  root.addChild(leftEyeWhite);
  const rightEyeWhite = new PIXI.Graphics();
  rightEyeWhite.beginFill(0xffffff); rightEyeWhite.drawEllipse(24, -12, 18, 14); rightEyeWhite.endFill();
  root.addChild(rightEyeWhite);

  // Pupils (layered circles)
  const leftPupil = new PIXI.Graphics();
  leftPupil.beginFill(0x7c3aed); leftPupil.drawCircle(-24, -12, 10); leftPupil.endFill();
  leftPupil.beginFill(0x4c0e8f); leftPupil.drawCircle(-24, -12, 6);  leftPupil.endFill();
  leftPupil.beginFill(0x000000); leftPupil.drawCircle(-24, -12, 3);  leftPupil.endFill();
  leftPupil.beginFill(0xffffff, 0.85); leftPupil.drawCircle(-20, -16, 2.5); leftPupil.endFill();
  root.addChild(leftPupil);
  const rightPupil = new PIXI.Graphics();
  rightPupil.beginFill(0x7c3aed); rightPupil.drawCircle(24, -12, 10);  rightPupil.endFill();
  rightPupil.beginFill(0x4c0e8f); rightPupil.drawCircle(24, -12, 6);   rightPupil.endFill();
  rightPupil.beginFill(0x000000); rightPupil.drawCircle(24, -12, 3);   rightPupil.endFill();
  rightPupil.beginFill(0xffffff, 0.85); rightPupil.drawCircle(28, -16, 2.5); rightPupil.endFill();
  root.addChild(rightPupil);

  // Eyelashes arc
  const lashes = new PIXI.Graphics();
  lashes.lineStyle(3, 0x1a0533, 1);
  lashes.arc(-24, -12, 14, Math.PI, 0, false);
  lashes.arc(24, -12, 14, Math.PI, 0, false);
  root.addChild(lashes);

  // Eyebrows
  const leftBrow = new PIXI.Graphics();
  leftBrow.lineStyle(3.5, 0x2d0040, 1);
  leftBrow.moveTo(-38, -30); leftBrow.bezierCurveTo(-30, -38, -16, -37, -10, -30);
  root.addChild(leftBrow);
  const rightBrow = new PIXI.Graphics();
  rightBrow.lineStyle(3.5, 0x2d0040, 1);
  rightBrow.moveTo(10, -30); rightBrow.bezierCurveTo(16, -37, 30, -38, 38, -30);
  root.addChild(rightBrow);

  // Nose
  const nose = new PIXI.Graphics();
  nose.beginFill(0xd4a8a0, 0.5); nose.drawEllipse(0, 10, 5, 3); nose.endFill();
  root.addChild(nose);

  // Mouth
  const mouth = new PIXI.Graphics();
  mouth.beginFill(0xe8758f); mouth.drawEllipse(0, 32, 16, 6); mouth.endFill();
  root.addChild(mouth);

  // Blush
  const blush = new PIXI.Graphics();
  blush.beginFill(0xff6b8a, 0.25);
  blush.drawEllipse(-38, 8, 20, 10);
  blush.drawEllipse(38, 8, 20, 10);
  blush.endFill();
  root.addChild(blush);

  return { root, head, leftEyeWhite, rightEyeWhite, leftPupil, rightPupil,
           leftBrow, rightBrow, mouth, blush, hair, body };
}

type AvatarParts = ReturnType<typeof buildAvatar>;

// ─── Parameter Mapping ────────────────────────────────────────────────────────

function applyParamsToParts(parts: AvatarParts, p: Live2DParams): void {
  const { root, head, leftEyeWhite, rightEyeWhite, leftPupil, rightPupil,
          leftBrow, rightBrow, mouth, blush, hair, body } = parts;

  const ax = (p['ParamAngleX'] ?? 0) / 30;
  const ay = (p['ParamAngleY'] ?? 0) / 30;
  const az = (p['ParamAngleZ'] ?? 0) / 30;

  root.rotation = az * 0.08;
  head.x = ax * 10;  head.y = ay * 8;

  const bax = (p['ParamBodyAngleX'] ?? 0) / 10;
  body.rotation = bax * 0.06;
  body.x = bax * 5;
  hair.x = head.x * 0.7;  hair.y = head.y * 0.5;

  const eyeL = Math.max(0.05, p['ParamEyeOpenL'] ?? 1);
  const eyeR = Math.max(0.05, p['ParamEyeOpenR'] ?? 1);
  leftEyeWhite.scale.y  = eyeL;   leftPupil.scale.y  = eyeL;
  rightEyeWhite.scale.y = eyeR;   rightPupil.scale.y = eyeR;

  leftEyeWhite.x  = head.x * 0.6;  leftEyeWhite.y  = head.y * 0.6;
  leftPupil.x     = head.x * 0.6 + ax * 4;  leftPupil.y = head.y * 0.6 + ay * 3;
  rightEyeWhite.x = head.x * 0.6;  rightEyeWhite.y = head.y * 0.6;
  rightPupil.x    = head.x * 0.6 + ax * 4;  rightPupil.y = head.y * 0.6 + ay * 3;

  leftBrow.y  = head.y * 0.5 - (p['ParamBrowLY'] ?? 0) / 5 * 4;
  rightBrow.y = head.y * 0.5 - (p['ParamBrowRY'] ?? 0) / 5 * 4;
  leftBrow.x  = head.x * 0.6;  rightBrow.x = head.x * 0.6;

  const mo = Math.max(0, p['ParamMouthOpenY'] ?? 0);
  const mf = p['ParamMouthForm'] ?? 0.5;
  mouth.scale.y = 1 + mo * 1.4;  mouth.scale.x = 1 + mf * 0.3;
  mouth.x = head.x * 0.6;  mouth.y = head.y * 0.6;

  blush.alpha = 0.18 + (p['ParamCheek'] ?? 0) * 0.5;
}

export interface PixiSkinRendererOptions {
  transparent?: boolean;
}

export class PixiSkinRenderer implements IAvatarRenderer {
  private app: any | null = null;
  private parts: AvatarParts | null = null;
  private transparent: boolean;

  constructor(options: PixiSkinRendererOptions = {}) {
    this.transparent = options.transparent ?? true;
  }

  mount(container: HTMLDivElement): void {
    const w = container.clientWidth  || 400;
    const h = container.clientHeight || 500;

    const app = new PIXI.Application({
      width: w, height: h,
      backgroundAlpha: this.transparent ? 0 : 1,
      backgroundColor: 0x000000,
      clearBeforeRender: true,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
    const view = app.view as HTMLCanvasElement;
    view.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;background:transparent !important;';
    container.appendChild(view);
    this.app = app;

    if (!this.transparent) {
      const bg = new PIXI.Graphics();
      bg.beginFill(0x0d0117); bg.drawRect(0, 0, w, h); bg.endFill();
      bg.beginFill(0x3d0080, 0.12); bg.drawCircle(w / 2, h / 2 + 20, 180); bg.endFill();
      app.stage.addChild(bg);
    }

    this.parts = buildAvatar(app);

    const badge = new PIXI.Text('Pixi Debug Skin', {
      fontFamily: 'monospace', fontSize: 10, fill: 0x9b5de5,
    });
    badge.alpha = 0.5;
    badge.x = 10; badge.y = 10;
    app.stage.addChild(badge);
  }

  applyParams(params: Record<string, number>): void {
    if (this.parts) applyParamsToParts(this.parts, params);
  }

  destroy(): void {
    this.app?.destroy(true, { children: true, texture: true });
    this.app = null;
    this.parts = null;
  }
}
