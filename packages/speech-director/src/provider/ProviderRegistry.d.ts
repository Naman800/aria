/**
 * ProviderRegistry.ts — Speech Provider Registry
 *
 * Manages the registration and retrieval of ISpeechProviders.
 * The Speech Director acts as a plugin host where various TTS engines
 * (e.g., Kokoro, Piper, ElevenLabs) can be registered.
 */
import type { ISpeechProvider } from '@aria/contracts';
export declare class ProviderRegistry {
    private readonly providers;
    /**
     * Register a new speech provider.
     */
    register(provider: ISpeechProvider): void;
    /**
     * Unregister an existing speech provider.
     */
    unregister(providerId: string): void;
    /**
     * Retrieve a provider by ID.
     */
    get(providerId: string): ISpeechProvider | undefined;
    /**
     * Get all registered providers.
     */
    getAll(): readonly ISpeechProvider[];
    /**
     * Clear all registered providers.
     */
    clear(): void;
}
