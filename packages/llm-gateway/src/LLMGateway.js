import { PromptCompiler } from './PromptCompiler.js';
import { MockProvider } from './providers/MockProvider.js';
import { GeminiProvider } from './providers/GeminiProvider.js';
import { OpenRouterProvider } from './providers/OpenRouterProvider.js';
import { GroqProvider } from './providers/GroqProvider.js';
import { GLMProvider } from './providers/GLMProvider.js';
import { OpenCodeZenProvider } from './providers/OpenCodeZenProvider.js';
import { OllamaProvider } from './providers/OllamaProvider.js';
import { NvidiaProvider } from './providers/NvidiaProvider.js';
import { ModelRouter } from './router/ModelRouter.js';
import { UsageMetricsTracker } from './metrics/UsageMetrics.js';
/**
 * LLMGateway — Production-grade multi-provider AI routing coordinator.
 */
export class LLMGateway {
    providers = new Map();
    compiler = new PromptCompiler();
    router;
    metricsTracker = new UsageMetricsTracker();
    keySafe;
    providerConfigs;
    constructor(options = {}) {
        const list = options.providers ?? [
            new MockProvider(),
            new GeminiProvider(),
            new OpenRouterProvider(),
            new GroqProvider(),
            new GLMProvider(),
            new OpenCodeZenProvider(),
            new OllamaProvider(),
            new NvidiaProvider(),
        ];
        const names = [];
        for (const provider of list) {
            this.providers.set(provider.providerName, provider);
            names.push(provider.providerName);
        }
        this.router = new ModelRouter(names);
        this.keySafe = options.keySafe;
        this.providerConfigs = options.providerConfigs;
        // Asynchronously initialize all registered providers
        if (this.keySafe) {
            this.initializeProviders(this.keySafe);
        }
    }
    /**
     * Safe key credentials config updates dynamically.
     */
    setKeySafe(keySafe) {
        this.keySafe = keySafe;
        this.initializeProviders(keySafe);
    }
    /**
     * Update provider configs dynamically.
     */
    setProviderConfigs(configs) {
        this.providerConfigs = configs;
        if (this.keySafe) {
            this.initializeProviders(this.keySafe);
        }
    }
    initializeProviders(keySafe) {
        for (const provider of this.providers.values()) {
            provider.initialize(keySafe, this.providerConfigs?.[provider.providerName]);
            const hm = this.router.getHealthManager(provider.providerName);
            if (hm) {
                hm.setAvailability(provider.isAvailable());
            }
        }
    }
    /**
     * Routes the ModelRequest to the best available provider and returns normalized outputs.
     * Logs execution metrics.
     */
    async executeRequest(request, timestamp = Date.now()) {
        // 1. Resolve best route dynamically using ModelRouter if provider is auto/mock
        const format = request.context.characterState.streamContext.format;
        const requiredCaps = request.requiredCapabilities ?? [];
        const route = this.router.selectBestRoute(format, requiredCaps, timestamp);
        let targetProviderName = request.gatewayConfig.provider;
        let targetModelName = request.modelConfig.modelName;
        // Use routed candidate if config is auto
        if (targetProviderName === 'auto' && route) {
            targetProviderName = route.providerName;
            targetModelName = route.modelName;
        }
        const provider = this.providers.get(targetProviderName);
        const hm = this.router.getHealthManager(targetProviderName);
        if (!provider || !provider.isAvailable()) {
            // Record failure on circuit breaker for unreachable/unavailable providers
            if (hm)
                hm.recordFailure(timestamp);
            return {
                response: this.createEmptyResponse(targetProviderName, timestamp),
                error: `Provider "${targetProviderName}" is unavailable or lacks API keys.`,
            };
        }
        const startTime = performance.now();
        try {
            const compiled = this.compiler.compile(request.context);
            // Construct routing request
            const routedRequest = {
                ...request,
                gatewayConfig: {
                    ...request.gatewayConfig,
                    provider: targetProviderName,
                },
                modelConfig: {
                    ...request.modelConfig,
                    modelName: targetModelName,
                },
            };
            // Wrap with timeout race
            const executionPromise = provider.chat(routedRequest);
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => {
                    reject(new Error('Gateway inference request timed out.'));
                }, request.gatewayConfig.timeoutMs);
            });
            const outcome = await Promise.race([executionPromise, timeoutPromise]);
            const latencyMs = performance.now() - startTime;
            if (outcome.error) {
                if (hm)
                    hm.recordFailure(timestamp);
            }
            else {
                if (hm)
                    hm.recordSuccess(latencyMs);
                // Track metrics audit hook
                this.metricsTracker.recordMetric({
                    provider: targetProviderName,
                    model: targetModelName,
                    usage: outcome.response.usage,
                    latencyMs,
                    timestamp,
                });
            }
            return outcome;
        }
        catch (err) {
            if (hm)
                hm.recordFailure(timestamp);
            return {
                response: this.createEmptyResponse(targetProviderName, timestamp),
                error: err?.message ?? String(err),
            };
        }
    }
    /**
     * Exposes active ModelRouter.
     */
    getRouter() {
        return this.router;
    }
    /**
     * Exposes audit metrics.
     */
    getMetricsTracker() {
        return this.metricsTracker;
    }
    getProvidersMap() {
        return new Map(this.providers);
    }
    /**
     * Diagnoses health check status of all registered providers.
     */
    async diagnose() {
        const report = {};
        for (const [name, provider] of this.providers) {
            const health = await provider.healthCheck();
            report[name] = health.status === 'healthy';
        }
        return report;
    }
    createEmptyResponse(providerName, timestamp) {
        return Object.freeze({
            text: '',
            usage: Object.freeze({ promptTokens: 0, completionTokens: 0, totalTokens: 0 }),
            metadata: Object.freeze({
                providerName,
                modelName: 'unknown',
                latencyMs: 0,
                finishReason: 'error',
            }),
            warnings: Object.freeze([]),
        });
    }
}
