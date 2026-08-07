/**
 * ProviderRegistry.ts — Speech Provider Registry
 *
 * Manages the registration and retrieval of ISpeechProviders.
 * The Speech Director acts as a plugin host where various TTS engines
 * (e.g., Kokoro, Piper, ElevenLabs) can be registered.
 */
import type { ISpeechProvider } from '@aria/contracts';

export class ProviderRegistry {
  private readonly providers = new Map<string, ISpeechProvider>();

  /**
   * Register a new speech provider.
   */
  public register(provider: ISpeechProvider): void {
    if (this.providers.has(provider.id)) {
      throw new Error(`Provider with id '${provider.id}' is already registered.`);
    }
    this.providers.set(provider.id, provider);
  }

  /**
   * Unregister an existing speech provider.
   */
  public unregister(providerId: string): void {
    this.providers.delete(providerId);
  }

  /**
   * Retrieve a provider by ID.
   */
  public get(providerId: string): ISpeechProvider | undefined {
    return this.providers.get(providerId);
  }

  /**
   * Get all registered providers.
   */
  public getAll(): readonly ISpeechProvider[] {
    return Array.from(this.providers.values());
  }

  /**
   * Clear all registered providers.
   */
  public clear(): void {
    this.providers.clear();
  }
}
