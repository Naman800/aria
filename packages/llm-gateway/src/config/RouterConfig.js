export const ROUTER_CONFIGS = {
    chat: {
        fallbackOrder: ['gemini', 'groq', 'openrouter', 'glm', 'opencodezen', 'ollama'],
    },
    coding: {
        fallbackOrder: ['openrouter', 'groq', 'ollama'],
    },
    offline: {
        fallbackOrder: ['ollama'],
    },
};
