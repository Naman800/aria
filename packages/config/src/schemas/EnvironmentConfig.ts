import { ConfigSchema, EnvironmentConfig, ValidationResult, ValidationIssue } from '../contracts';

const VALID_NODE_ENVS = ['development', 'production', 'test'] as const;

/** Concrete schema for EnvironmentConfig. Implements Repository_Architecture.md §9. */
export const environmentConfigSchema: ConfigSchema<EnvironmentConfig> = {
  name: 'EnvironmentConfig',

  defaults: {
    nodeEnv: 'development',
    debugMode: false,
    useMockData: false,
  },

  validate(raw: unknown): ValidationResult {
    const issues: ValidationIssue[] = [];

    if (typeof raw !== 'object' || raw === null) {
      return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
    }

    const r = raw as Record<string, unknown>;

    if (r.nodeEnv !== undefined && !VALID_NODE_ENVS.includes(r.nodeEnv as any)) {
      issues.push({
        path: 'nodeEnv',
        message: `nodeEnv must be one of: ${VALID_NODE_ENVS.join(', ')}`,
        severity: 'error',
      });
    }

    if (r.debugMode !== undefined && typeof r.debugMode !== 'boolean') {
      issues.push({ path: 'debugMode', message: 'debugMode must be a boolean', severity: 'error' });
    }

    if (r.useMockData !== undefined && typeof r.useMockData !== 'boolean') {
      issues.push({ path: 'useMockData', message: 'useMockData must be a boolean', severity: 'error' });
    }

    return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
  },

  applyDefaults(partial: Partial<EnvironmentConfig>): EnvironmentConfig {
    return {
      nodeEnv: partial.nodeEnv ?? this.defaults.nodeEnv!,
      debugMode: partial.debugMode ?? this.defaults.debugMode!,
      useMockData: partial.useMockData ?? this.defaults.useMockData!,
    };
  },
};
