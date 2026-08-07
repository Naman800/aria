import type { ModelRequest, GatewayResult, ProviderType, ModelCapability, SecureKeySafe, ProviderHealthResult } from '@aria/contracts';
import type { ILLMProvider, ProviderConfig } from './ILLMProvider.js';
export declare class MockProvider implements ILLMProvider {
    readonly providerName = "mock";
    readonly providerType: ProviderType;
    private keySafe?;
    private baseUrl?;
    initialize(keySafe: SecureKeySafe, config?: ProviderConfig): void;
    isAvailable(): boolean;
    getModels(): readonly string[];
    supports(capability: ModelCapability): boolean;
    chat(request: ModelRequest): Promise<GatewayResult>;
    stream(request: ModelRequest): Promise<AsyncIterable<GatewayResult>>;
    healthCheck(): Promise<ProviderHealthResult>;
    private createEmptyResponse;
}
