/**
 * Global Model Registry.
 * Centralizes model capabilities and base priority values to prevent hardcoding.
 */
export class ModelRegistry {
    entries = [
        {
            provider: 'gemini',
            model: 'gemini-2.5-flash',
            capabilities: ['chat', 'vision'],
            priority: 10,
        },
        {
            provider: 'gemini',
            model: 'gemini-2.5-flash-lite',
            capabilities: ['chat'],
            priority: 8,
        },
        {
            provider: 'groq',
            model: 'llama-3.3-70b-versatile',
            capabilities: ['chat', 'code'],
            priority: 9,
        },
        {
            provider: 'openrouter',
            model: 'deepseek/deepseek-chat',
            capabilities: ['chat', 'reasoning', 'code'],
            priority: 7,
        },
        {
            provider: 'glm',
            model: 'glm-4',
            capabilities: ['chat'],
            priority: 6,
        },
        {
            provider: 'opencodezen',
            model: 'opencode-zen-base',
            capabilities: ['chat', 'code'],
            priority: 5,
        },
        {
            provider: 'ollama',
            model: 'qwen-3.5-local',
            capabilities: ['chat', 'code'],
            priority: 1, // Fallback priority
        },
    ];
    getEntries() {
        return Object.freeze(this.entries.map((e) => Object.freeze({
            ...e,
            capabilities: Object.freeze([...e.capabilities]),
        })));
    }
    getEntriesForProvider(provider) {
        return Object.freeze(this.entries
            .filter((e) => e.provider === provider)
            .map((e) => Object.freeze({
            ...e,
            capabilities: Object.freeze([...e.capabilities]),
        })));
    }
    getCapabilities(provider, model) {
        const entry = this.entries.find((e) => e.provider === provider && e.model === model);
        return entry ? entry.capabilities : [];
    }
}
export const modelRegistry = new ModelRegistry();
