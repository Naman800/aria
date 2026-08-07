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
export declare class Live2DRenderer implements IAvatarRenderer {
    private app;
    private model;
    private placeholderCanvas;
    private container;
    private pendingParams;
    private latestParams;
    private modelReady;
    private readonly handleResize;
    private readonly assetsBasePath;
    private readonly modelId;
    private readonly manifestFilename;
    private readonly transparent;
    constructor(options?: Live2DRendererOptions);
    /** Test stage for binary isolation: 'circle' | 'sdk_registered' | 'model_normal' */
    static TEST_STAGE: 'circle' | 'sdk_registered' | 'model_normal';
    mount(container: HTMLDivElement): void;
    applyParams(params: Record<string, number>): void;
    destroy(): void;
    private loadModel;
    /**
     * Push the latest Runtime parameter map to the Cubism Core model.
     * Runs every frame at LOW priority (after pixi-live2d-display's own update).
     * This ensures Runtime-driven values (blink, breath, lip-sync, etc.) are
     * applied on top of whatever the internal motion manager may have set.
     */
    private parameterTick;
    /** Scale and position the model to fill the view, bottom-anchored. */
    private fitModelToView;
    private syncPlaceholderSize;
    private onResize;
}
