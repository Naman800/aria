import type { ProviderType } from '@aria/contracts';

export interface ProviderConfigEntry {
  readonly providerName: string;
  readonly type: ProviderType;
  readonly defaultModel: string;
}

export const PROVIDER_CONFIGS: readonly ProviderConfigEntry[] = Object.freeze([
  Object.freeze({
    providerName: 'gemini',
    type: 'cloud',
    defaultModel: 'gemini-2.5-flash',
  }),
  Object.freeze({
    providerName: 'groq',
    type: 'cloud',
    defaultModel: 'llama-3.3-70b-versatile',
  }),
  Object.freeze({
    providerName: 'openrouter',
    type: 'cloud',
    defaultModel: 'deepseek/deepseek-chat',
  }),
  Object.freeze({
    providerName: 'glm',
    type: 'cloud',
    defaultModel: 'glm-4',
  }),
  Object.freeze({
    providerName: 'opencodezen',
    type: 'cloud',
    defaultModel: 'opencode-zen-base',
  }),
  Object.freeze({
    providerName: 'ollama',
    type: 'local',
    defaultModel: 'qwen-3.5-local',
  }),
]);
