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

export class MockProvider implements ILLMProvider {
  public readonly providerName = 'mock';
  public readonly providerType: ProviderType = 'local';
  
  private keySafe?: SecureKeySafe;
  private baseUrl?: string;

  public initialize(keySafe: SecureKeySafe, config?: ProviderConfig): void {
    this.keySafe = keySafe;
    this.baseUrl = config?.baseUrl;
  }

  public isAvailable(): boolean {
    return true; // Mock is always available
  }

  public getModels(): readonly string[] {
    return ['mock-model'];
  }

  public supports(capability: ModelCapability): boolean {
    return true; // Mock supports all capabilities for test safety
  }

  public async chat(request: ModelRequest): Promise<GatewayResult> {
    const startTime = performance.now();

    // Emulate latency if request.gatewayConfig.timeoutMs is smaller than 20ms
    const latency = request.gatewayConfig.provider === 'mock' ? 5 : 0;
    if (latency > 0) {
      await new Promise((resolve) => setTimeout(resolve, latency));
    }

    // Check for simulated errors (e.g. timeout emulation)
    if (request.gatewayConfig.timeoutMs < latency) {
      return {
        response: this.createEmptyResponse('timeout'),
        error: 'Gateway inference request timed out.',
      };
    }

    const elapsed = performance.now() - startTime;

    const response: AIResponse = {
      text: `Hello from Mock! stageName is ${request.context.characterIdentity.stageName}. Goal was: ${request.context.conversationDecision.plan.goal}`,
      usage: {
        promptTokens: 120,
        completionTokens: 25,
        totalTokens: 145,
      },
      metadata: {
        providerName: this.providerName,
        modelName: request.modelConfig.modelName,
        latencyMs: elapsed,
        finishReason: 'stop',
      },
      warnings: [],
    };

    return {
      response: Object.freeze({
        ...response,
        usage: Object.freeze({ ...response.usage }),
        metadata: Object.freeze({ ...response.metadata }),
        warnings: Object.freeze([...response.warnings]),
      }),
    };
  }

  public async stream(request: ModelRequest): Promise<AsyncIterable<GatewayResult>> {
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
