import type { ModelRequest, GatewayResult, ProviderType, ModelCapability, SecureKeySafe, ProviderHealthResult } from '@aria/contracts';
export interface ProviderConfig {
    baseUrl?: string;
}
/**
 * Pluggable provider adapter contract.
 * Implements: ILLMProvider abstraction.
 */
export interface ILLMProvider {
    readonly providerName: string;
    readonly providerType: ProviderType;
    /** Initializes credentials safety and client configs. */
    initialize(keySafe: SecureKeySafe, config?: ProviderConfig): void;
    /** Confirms credentials or connection availability parameters. */
    isAvailable(): boolean;
    /** Returns lists of model names supported by this adapter. */
    getModels(): readonly string[];
    /** Checks if this provider adapter supports the target capability. */
    supports(capability: ModelCapability): boolean;
    /** Standard text completion call. */
    chat(request: ModelRequest): Promise<GatewayResult>;
    /** Streaming completions connector returning an async iterable. */
    stream(request: ModelRequest): Promise<AsyncIterable<GatewayResult>>;
    /** Perform direct provider API ping diagnostics. */
    healthCheck(): Promise<ProviderHealthResult>;
}
