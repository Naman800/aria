import type { RegistryEntry, ModelCapability } from '@aria/contracts';
/**
 * Global Model Registry.
 * Centralizes model capabilities and base priority values to prevent hardcoding.
 */
export declare class ModelRegistry {
    private readonly entries;
    getEntries(): readonly RegistryEntry[];
    getEntriesForProvider(provider: string): readonly RegistryEntry[];
    getCapabilities(provider: string, model: string): readonly ModelCapability[];
}
export declare const modelRegistry: ModelRegistry;
