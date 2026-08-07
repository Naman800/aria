export class ProviderRegistry {
    providers = new Map();
    /**
     * Register a new speech provider.
     */
    register(provider) {
        if (this.providers.has(provider.id)) {
            throw new Error(`Provider with id '${provider.id}' is already registered.`);
        }
        this.providers.set(provider.id, provider);
    }
    /**
     * Unregister an existing speech provider.
     */
    unregister(providerId) {
        this.providers.delete(providerId);
    }
    /**
     * Retrieve a provider by ID.
     */
    get(providerId) {
        return this.providers.get(providerId);
    }
    /**
     * Get all registered providers.
     */
    getAll() {
        return Array.from(this.providers.values());
    }
    /**
     * Clear all registered providers.
     */
    clear() {
        this.providers.clear();
    }
}
