import type { ProviderType } from '@aria/contracts';
export interface ProviderConfigEntry {
    readonly providerName: string;
    readonly type: ProviderType;
    readonly defaultModel: string;
}
export declare const PROVIDER_CONFIGS: readonly ProviderConfigEntry[];
