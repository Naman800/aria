import type { ModelRequest, GatewayResult, SecureKeySafe } from '@aria/contracts';
import type { ILLMProvider, ProviderConfig } from './providers/ILLMProvider.js';
import { ModelRouter } from './router/ModelRouter.js';
import { UsageMetricsTracker } from './metrics/UsageMetrics.js';
export interface LLMGatewayOptions {
    providers?: ILLMProvider[];
    keySafe?: SecureKeySafe;
    providerConfigs?: Record<string, ProviderConfig>;
}
/**
 * LLMGateway — Production-grade multi-provider AI routing coordinator.
 */
export declare class LLMGateway {
    private readonly providers;
    private readonly compiler;
    private readonly router;
    private readonly metricsTracker;
    private keySafe?;
    private providerConfigs?;
    constructor(options?: LLMGatewayOptions);
    /**
     * Safe key credentials config updates dynamically.
     */
    setKeySafe(keySafe: SecureKeySafe): void;
    /**
     * Update provider configs dynamically.
     */
    setProviderConfigs(configs: Record<string, ProviderConfig>): void;
    private initializeProviders;
    /**
     * Routes the ModelRequest to the best available provider and returns normalized outputs.
     * Logs execution metrics.
     */
    executeRequest(request: ModelRequest, timestamp?: number): Promise<GatewayResult>;
    /**
     * Exposes active ModelRouter.
     */
    getRouter(): ModelRouter;
    /**
     * Exposes audit metrics.
     */
    getMetricsTracker(): UsageMetricsTracker;
    getProvidersMap(): Map<string, ILLMProvider>;
    /**
     * Diagnoses health check status of all registered providers.
     */
    diagnose(): Promise<Record<string, boolean>>;
    private createEmptyResponse;
}
