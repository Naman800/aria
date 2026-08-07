import { ConfigSchema, PlatformCredentialsConfig, ValidationResult, ValidationIssue } from '../contracts';

/**
 * Concrete schema for PlatformCredentialsConfig.
 * All fields are optional — the application must verify that it has the
 * credentials it needs for the features it intends to use.
 *
 * SECURITY: Values in this config are never logged by this package.
 * Implements Repository_Architecture.md §9 (Platform Credentials).
 */
export const platformCredentialsConfigSchema: ConfigSchema<PlatformCredentialsConfig> = {
  name: 'PlatformCredentialsConfig',

  defaults: {},

  validate(raw: unknown): ValidationResult {
    const issues: ValidationIssue[] = [];

    if (typeof raw !== 'object' || raw === null) {
      return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
    }

    const r = raw as Record<string, unknown>;
    const optionalStrings: (keyof PlatformCredentialsConfig)[] = [
      'geminiApiKey',
      'geminiBaseUrl',
      'groqApiKey',
      'groqBaseUrl',
      'glmApiKey',
      'glmBaseUrl',
      'openRouterApiKey',
      'openRouterBaseUrl',
      'openCodeZenApiKey',
      'openCodeZenBaseUrl',
      'nvidiaApiKey',
      'nvidiaBaseUrl',
      'ollamaHost',
      'elevenLabsApiKey',
      'youtubeApiKey',
      'youtubeOAuth',
      'twitchClientId',
      'twitchClientSecret',
      'twitchToken',
      'obsHost',
      'obsPort',
      'obsPassword'
    ];

    for (const key of optionalStrings) {
      if (r[key] !== undefined && (typeof r[key] !== 'string' || (r[key] as string).trim() === '')) {
        issues.push({ path: key, message: `${key} must be a non-empty string if provided`, severity: 'error' });
      }
    }

    if (Object.values(r).every((v) => v === undefined)) {
      issues.push({ path: '', message: 'No platform credentials provided — some features will be unavailable', severity: 'warning' });
    }

    return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
  },

  applyDefaults(partial: Partial<PlatformCredentialsConfig>): PlatformCredentialsConfig {
    return { ...partial };
  },
};
