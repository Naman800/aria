import type { ModelRequest, GatewayResult, ProviderType, ModelCapability, SecureKeySafe, ProviderHealthResult } from '@aria/contracts';
import type { ILLMProvider, ProviderConfig } from './ILLMProvider.js';
export declare class OllamaProvider implements ILLMProvider {
    readonly providerName = "ollama";
    readonly providerType: ProviderType;
    private isLocalEndpointLive;
    private baseUrl?;
    initialize(_keySafe: SecureKeySafe, config?: ProviderConfig): void;
    isAvailable(): boolean;
    setLocalAvailable(live: boolean): void;
    getModels(): readonly string[];
    supports(capability: ModelCapability): boolean;
    chat(request: ModelRequest): Promise<GatewayResult>;
    stream(request: ModelRequest): Promise<AsyncIterable<GatewayResult>>;
    healthCheck(): Promise<ProviderHealthResult>;
    private createEmptyResponse;
}
