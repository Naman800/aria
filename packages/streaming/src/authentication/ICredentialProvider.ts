import { ProviderCredentials, StreamingPlatform } from '@aria/contracts';

export interface ICredentialProvider {
    getCredentials(platform: StreamingPlatform): Promise<ProviderCredentials>;
    refreshCredentials(platform: StreamingPlatform): Promise<ProviderCredentials>;
    reportExpiration(platform: StreamingPlatform): void;
}
