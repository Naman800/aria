import type {
  ModelRequest,
  GatewayResult,
  ProviderType,
  ModelCapability,
  SecureKeySafe,
  ProviderHealthResult,
  AIResponse,
} from '@aria/contracts';
import type { ILLMProvider, ProviderConfig } from './ILLMProvider.js';

export class OpenRouterProvider implements ILLMProvider {
  public readonly providerName = 'openrouter';
  public readonly providerType: ProviderType = 'cloud';
  
  private keySafe?: SecureKeySafe;
  private baseUrl?: string;

  public initialize(keySafe: SecureKeySafe, config?: ProviderConfig): void {
    this.keySafe = keySafe;
    this.baseUrl = config?.baseUrl;
  }

  public isAvailable(): boolean {
    return this.keySafe?.getKey(this.providerName) !== undefined;
  }

  public getModels(): readonly string[] {
    return ['deepseek/deepseek-chat'];
  }

  public supports(capability: ModelCapability): boolean {
    return capability === 'chat' || capability === 'reasoning' || capability === 'code';
  }

  public async chat(request: ModelRequest): Promise<GatewayResult> {
    const key = this.keySafe?.getKey(this.providerName);
    if (!key) {
      return { response: this.createEmptyResponse('error'), error: 'Missing OpenRouter API key.' };
    }

    const startTime = performance.now();
    const elapsed = performance.now() - startTime;
    const text = `OpenRouter response for active topic: ${request.context.characterState.streamContext.currentTopic}`;

    return {
      response: Object.freeze({
        text,
        usage: Object.freeze({ promptTokens: 75, completionTokens: 20, totalTokens: 95 }),
        metadata: Object.freeze({
          providerName: this.providerName,
          modelName: request.modelConfig.modelName,
          latencyMs: elapsed,
          finishReason: 'stop',
        }),
        warnings: Object.freeze([]),
      }),
    };
  }

  public async stream(request: ModelRequest): Promise<AsyncIterable<GatewayResult>> {
    const key = this.keySafe?.getKey(this.providerName);
    if (!key) throw new Error('Missing OpenRouter API key for stream.');

    const result = await this.chat(request);
    return {
      [Symbol.asyncIterator]() {
        let done = false;
        return {
          async next() {
            if (done) return { done: true, value: undefined };
            done = true;
            return { done: false, value: result };
          },
        };
      },
    };
  }

  public async healthCheck(): Promise<ProviderHealthResult> {
    if (!this.isAvailable()) {
      return { status: 'unhealthy', message: 'OpenRouter credentials missing.' };
    }
    return { status: 'healthy' };
  }

  private createEmptyResponse(reason: string): AIResponse {
    return Object.freeze({
      text: '',
      usage: Object.freeze({ promptTokens: 0, completionTokens: 0, totalTokens: 0 }),
      metadata: Object.freeze({
        providerName: this.providerName,
        modelName: 'unknown',
        latencyMs: 0,
        finishReason: reason,
      }),
      warnings: Object.freeze([]),
    });
  }
}
