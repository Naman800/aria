import type { ModelCapability } from '@aria/contracts';
import { ProviderHealthManager } from '../health/ProviderHealthManager.js';
export interface RouteTarget {
    readonly providerName: string;
    readonly modelName: string;
    readonly score: number;
}
export declare class ModelRouter {
    private readonly healthManagers;
    constructor(providers: readonly string[]);
    /**
     * Automatically routes the best candidate model based on task context and dynamic scoring.
     */
    selectBestRoute(format: string, requiredCapabilities?: readonly ModelCapability[], timestamp?: number): RouteTarget | undefined;
    getHealthManager(provider: string): ProviderHealthManager | undefined;
}
