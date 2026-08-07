import type { IAvatarRenderer, AvatarRendererKey } from './AvatarRenderer';
import { PixiSkinRenderer } from './PixiSkinRenderer';
import { Live2DRenderer }   from './Live2DRenderer';

let defaultRendererKey: AvatarRendererKey = 'live2d';
let defaultModelId = 'alexia';

try {
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    defaultRendererKey = (import.meta.env.VITE_AVATAR_RENDERER as AvatarRendererKey) ?? 'live2d';
    // @ts-ignore
    defaultModelId = import.meta.env.VITE_LIVE2D_MODEL_ID ?? 'alexia';
  }
} catch (e) {}

export interface AvatarRendererFactoryOptions {
  rendererKey?: AvatarRendererKey;
  assetsBasePath?: string;
  modelId?: string;
  manifestFilename?: string;
}

export function createAvatarRenderer(options: AvatarRendererFactoryOptions = {}): IAvatarRenderer {
  const key = options.rendererKey ?? defaultRendererKey;
  switch (key) {
    case 'pixi':
      return new PixiSkinRenderer();
    case 'live2d':
    default:
      return new Live2DRenderer({
        assetsBasePath: options.assetsBasePath ?? '/assets/live2d',
        modelId: options.modelId ?? defaultModelId,
        manifestFilename: options.manifestFilename,
      });
  }
}

export function getActiveRendererKey(): AvatarRendererKey {
  return defaultRendererKey;
}

export { defaultRendererKey as RENDERER_KEY };
