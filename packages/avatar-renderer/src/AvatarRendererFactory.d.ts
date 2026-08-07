import type { IAvatarRenderer, AvatarRendererKey } from './AvatarRenderer';
declare let defaultRendererKey: AvatarRendererKey;
export interface AvatarRendererFactoryOptions {
    rendererKey?: AvatarRendererKey;
    assetsBasePath?: string;
    modelId?: string;
    manifestFilename?: string;
}
export declare function createAvatarRenderer(options?: AvatarRendererFactoryOptions): IAvatarRenderer;
export declare function getActiveRendererKey(): AvatarRendererKey;
export { defaultRendererKey as RENDERER_KEY };
