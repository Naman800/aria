import type { ModelContext } from '../context/types.js';

export interface UsageStatistics {
  readonly promptTokens: number;
  readonly completionTokens: number;
  readonly totalTokens: number;
}

export interface ProviderMetadata {
  readonly providerName: string;
  readonly modelName: string;
  readonly latencyMs: number;
  readonly finishReason: string;
}

export interface AIResponse {
  readonly text: string;
  readonly usage: UsageStatistics;
  readonly metadata: ProviderMetadata;
  readonly warnings: readonly string[];
}

export interface GatewayConfiguration {
  readonly provider: 'gemini' | 'openai' | 'mock' | string;
  readonly apiKey?: string;
  readonly timeoutMs: number;
  readonly maxRetries: number;
}

export interface ModelConfiguration {
  readonly modelName: string;
  readonly temperature: number;
  readonly maxTokens: number;
  readonly stopSequences?: readonly string[];
}

export interface PromptMessage {
  readonly role: 'system' | 'user' | 'assistant';
  readonly content: string;
}

export interface PromptCompilationResult {
  readonly messages: readonly PromptMessage[];
  readonly systemInstruction?: string;
}

export interface ModelRequest {
  readonly context: ModelContext;
  readonly gatewayConfig: GatewayConfiguration;
  readonly modelConfig: ModelConfiguration;
  readonly requiredCapabilities?: readonly ModelCapability[];
}

export interface GatewayResult {
  readonly response: AIResponse;
  readonly error?: string;
}

// ---------------------------------------------------------------------------
// Provider & Registry Upgrades
// ---------------------------------------------------------------------------

export type ProviderType = 'cloud' | 'local';
export type ModelCapability = 'chat' | 'reasoning' | 'vision' | 'code';

export interface SecureKeySafe {
  getKey(providerName: string): string | undefined;
}

export interface ProviderHealthResult {
  readonly status: 'healthy' | 'degraded' | 'unhealthy';
  readonly message?: string;
}

export interface RegistryEntry {
  readonly provider: string;
  readonly model: string;
  readonly capabilities: readonly ModelCapability[];
  readonly priority: number;
}
