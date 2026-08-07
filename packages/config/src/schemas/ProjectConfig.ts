import { ConfigSchema, ProjectConfig, ValidationResult, ValidationIssue } from '../contracts';

/** Simple SemVer pattern — not exhaustive but covers standard cases. */
const SEMVER_PATTERN = /^\d+\.\d+\.\d+(-[\w.]+)?(\+[\w.]+)?$/;

/** Concrete schema for ProjectConfig. Implements Repository_Architecture.md §9. */
export const projectConfigSchema: ConfigSchema<ProjectConfig> = {
  name: 'ProjectConfig',

  defaults: {
    name: 'Aria',
    version: '0.0.0',
  },

  validate(raw: unknown): ValidationResult {
    const issues: ValidationIssue[] = [];

    if (typeof raw !== 'object' || raw === null) {
      return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
    }

    const r = raw as Record<string, unknown>;

    // Only validate when explicitly provided — absent values fall back to schema defaults
    if (r.name !== undefined && (typeof r.name !== 'string' || r.name.trim() === '')) {
      issues.push({ path: 'name', message: 'name must be a non-empty string', severity: 'error' });
    }

    if (r.version !== undefined && (typeof r.version !== 'string' || !SEMVER_PATTERN.test(r.version))) {
      issues.push({ path: 'version', message: 'version must follow Semantic Versioning (e.g. "1.2.3")', severity: 'error' });
    }

    return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
  },

  applyDefaults(partial: Partial<ProjectConfig>): ProjectConfig {
    return {
      name: partial.name ?? this.defaults.name!,
      version: partial.version ?? this.defaults.version!,
    };
  },
};
