/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Avatar renderer to use: 'live2d' (default) | 'pixi' */
  readonly VITE_AVATAR_RENDERER?: string;
  /** Live2D model directory ID. Default: 'Aria' */
  readonly VITE_LIVE2D_MODEL_ID?: string;
}
