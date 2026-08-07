import type { ModelRequest, GatewayResult, SecureKeySafe, AIResponse } from '@aria/contracts';
import { PromptCompiler } from './PromptCompiler.js';
import type { ILLMProvider, ProviderConfig } from './providers/ILLMProvider.js';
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

export interface LLMGatewayOptions {
  providers?: ILLMProvider[];
  keySafe?: SecureKeySafe;
  providerConfigs?: Record<string, ProviderConfig>;
}

/**
 * LLMGateway — Production-grade multi-provider AI routing coordinator.
 */
export class LLMGateway {
  private readonly providers = new Map<string, ILLMProvider>();
  private readonly compiler = new PromptCompiler();
  private readonly router: ModelRouter;
  private readonly metricsTracker = new UsageMetricsTracker();
  private keySafe?: SecureKeySafe;
  private providerConfigs?: Record<string, ProviderConfig>;

  constructor(options: LLMGatewayOptions = {}) {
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

    const names: string[] = [];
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
  public setKeySafe(keySafe: SecureKeySafe): void {
    this.keySafe = keySafe;
    this.initializeProviders(keySafe);
  }

  /**
   * Update provider configs dynamically.
   */
  public setProviderConfigs(configs: Record<string, ProviderConfig>): void {
    this.providerConfigs = configs;
    if (this.keySafe) {
      this.initializeProviders(this.keySafe);
    }
  }

  private initializeProviders(keySafe: SecureKeySafe): void {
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
  public async executeRequest(request: ModelRequest, timestamp = Date.now()): Promise<GatewayResult> {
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
      if (hm) hm.recordFailure(timestamp);
      return {
        response: this.createEmptyResponse(targetProviderName, timestamp),
        error: `Provider "${targetProviderName}" is unavailable or lacks API keys.`,
      };
    }

    const startTime = performance.now();

    try {
      const compiled = this.compiler.compile(request.context);
      
      // Construct routing request
      const routedRequest: ModelRequest = {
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
      const timeoutPromise = new Promise<GatewayResult>((_, reject) => {
        setTimeout(() => {
          reject(new Error('Gateway inference request timed out.'));
        }, request.gatewayConfig.timeoutMs);
      });

      const outcome = await Promise.race([executionPromise, timeoutPromise]);
      const latencyMs = performance.now() - startTime;

      if (outcome.error) {
        if (hm) hm.recordFailure(timestamp);
      } else {
        if (hm) hm.recordSuccess(latencyMs);
        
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
    } catch (err: any) {
      if (hm) hm.recordFailure(timestamp);
      return {
        response: this.createEmptyResponse(targetProviderName, timestamp),
        error: err?.message ?? String(err),
      };
    }
  }

  /**
   * Exposes active ModelRouter.
   */
  public getRouter(): ModelRouter {
    return this.router;
  }

  /**
   * Exposes audit metrics.
   */
  public getMetricsTracker(): UsageMetricsTracker {
    return this.metricsTracker;
  }

  public getProvidersMap(): Map<string, ILLMProvider> {
    return new Map(this.providers);
  }

  /**
   * Diagnoses health check status of all registered providers.
   */
  public async diagnose(): Promise<Record<string, boolean>> {
    const report: Record<string, boolean> = {};
    for (const [name, provider] of this.providers) {
      const health = await provider.healthCheck();
      report[name] = health.status === 'healthy';
    }
    return report;
  }

  private createEmptyResponse(providerName: string, timestamp: number): AIResponse {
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
