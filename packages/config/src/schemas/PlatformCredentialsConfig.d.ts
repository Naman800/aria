import { ConfigSchema, PlatformCredentialsConfig } from '../contracts';
/**
 * Concrete schema for PlatformCredentialsConfig.
 * All fields are optional — the application must verify that it has the
 * credentials it needs for the features it intends to use.
 *
 * SECURITY: Values in this config are never logged by this package.
 * Implements Repository_Architecture.md §9 (Platform Credentials).
 */
export declare const platformCredentialsConfigSchema: ConfigSchema<PlatformCredentialsConfig>;
