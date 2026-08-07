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
export interface PixiSkinRendererOptions {
    transparent?: boolean;
}
export declare class PixiSkinRenderer implements IAvatarRenderer {
    private app;
    private parts;
    private transparent;
    constructor(options?: PixiSkinRendererOptions);
    mount(container: HTMLDivElement): void;
    applyParams(params: Record<string, number>): void;
    destroy(): void;
}
