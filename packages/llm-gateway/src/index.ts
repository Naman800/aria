export { LLMGateway, type LLMGatewayOptions } from './LLMGateway.js';
export { PromptCompiler } from './PromptCompiler.js';
export { MockProvider } from './providers/MockProvider.js';
export { GeminiProvider } from './providers/GeminiProvider.js';
export { OpenRouterProvider } from './providers/OpenRouterProvider.js';
export { GroqProvider } from './providers/GroqProvider.js';
export { GLMProvider } from './providers/GLMProvider.js';
export { OpenCodeZenProvider } from './providers/OpenCodeZenProvider.js';
export { OllamaProvider } from './providers/OllamaProvider.js';
export { NvidiaProvider } from './providers/NvidiaProvider.js';
export { ModelRouter } from './router/ModelRouter.js';
export { modelRegistry } from './config/ModelRegistry.js';
export { routingPolicy } from './router/RoutingPolicy.js';
export type { ILLMProvider } from './providers/ILLMProvider.js';

// Re-export contract types from @aria/contracts for easy consumer access
export type {
  UsageStatistics,
  ProviderMetadata,
  AIResponse,
  GatewayConfiguration,
  ModelConfiguration,
  PromptMessage,
  PromptCompilationResult,
  ModelRequest,
  GatewayResult,
  ProviderType,
  ModelCapability,
  SecureKeySafe,
  ProviderHealthResult,
  RegistryEntry,
} from '@aria/contracts';
