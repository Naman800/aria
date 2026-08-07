export type TaskType = 'chat' | 'coding' | 'offline';

export interface RouterConfig {
  readonly fallbackOrder: readonly string[];
}

export const ROUTER_CONFIGS: Record<TaskType, RouterConfig> = {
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
