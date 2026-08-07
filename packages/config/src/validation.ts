import { ConfigSchema, ValidationResult, ValidationIssue } from './contracts';

/**
 * Validates raw configuration against the provided schema.
 *
 * This is the low-level, non-throwing validation utility.
 * Use `createConfig` for the higher-level factory that applies defaults and
 * optionally throws on errors.
 *
 * @param schema - The ConfigSchema to validate against.
 * @param raw - The raw, untyped configuration supplied by the application.
 * @returns ValidationResult containing validity flag and all issues found.
 */
export function validateConfig<T extends object>(
  schema: ConfigSchema<T>,
  raw: unknown,
): ValidationResult {
  return schema.validate(raw);
}

/**
 * Formats validation issues into human-readable lines, suitable for logging.
 * Each line is prefixed with its severity level.
 *
 * @example
 * const result = validateConfig(runtimeConfigSchema, raw);
 * if (!result.valid) {
 *   logger.error(describeValidationResult(result));
 * }
 */
export function describeValidationResult(result: ValidationResult): string {
  if (result.issues.length === 0) return 'Configuration is valid.';

  return result.issues
    .map((issue: ValidationIssue) => {
      const location = issue.path ? `[${issue.path}]` : '[root]';
      return `${issue.severity.toUpperCase()} ${location}: ${issue.message}`;
    })
    .join('\n');
}
