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

export class OllamaProvider implements ILLMProvider {
  public readonly providerName = 'ollama';
  public readonly providerType: ProviderType = 'local';
  
  private isLocalEndpointLive = true;
  private baseUrl?: string;

  public initialize(_keySafe: SecureKeySafe, config?: ProviderConfig): void {
    // Local Ollama does not require keys safe credentials
    this.baseUrl = config?.baseUrl;
  }

  public isAvailable(): boolean {
    return this.isLocalEndpointLive;
  }

  public setLocalAvailable(live: boolean): void {
    this.isLocalEndpointLive = live;
  }

  public getModels(): readonly string[] {
    return ['qwen-3.5-local'];
  }

  public supports(capability: ModelCapability): boolean {
    return capability === 'chat' || capability === 'code';
  }

  public async chat(request: ModelRequest): Promise<GatewayResult> {
    if (!this.isLocalEndpointLive) {
      return { response: this.createEmptyResponse('error'), error: 'Local Ollama endpoint offline.' };
    }

    const startTime = performance.now();
    const elapsed = performance.now() - startTime;
    const text = `Local Ollama response for stageName: ${request.context.characterIdentity.stageName}`;

    return {
      response: Object.freeze({
        text,
        usage: Object.freeze({ promptTokens: 45, completionTokens: 12, totalTokens: 57 }),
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
    if (!this.isLocalEndpointLive) throw new Error('Local Ollama endpoint offline for stream.');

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
    if (!this.isLocalEndpointLive) {
      return { status: 'unhealthy', message: `Local Ollama endpoint ${this.baseUrl ?? 'port 11434'} unreachable.` };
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
