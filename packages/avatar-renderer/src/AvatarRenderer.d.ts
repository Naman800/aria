/**
 * AvatarRenderer - common interface for every avatar rendering skin.
 *
 * Both Live2DRenderer (production) and PixiSkinRenderer (debug) implement this
 * contract so the host panel can swap them without touching any other code.
 */
export interface IAvatarRenderer {
    /** Mounts the renderer into the given container element. */
    mount(container: HTMLDivElement): void;
    /** Called on every WebSocket live2d:frame with the latest parameter map. */
    applyParams(params: Record<string, number>): void;
    /** Tears down WebGL contexts, event listeners, and all managed resources. */
    destroy(): void;
}
/** Valid renderer keys accepted by AvatarRendererFactory. */
export type AvatarRendererKey = 'live2d' | 'pixi';
