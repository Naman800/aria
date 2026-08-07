import { ConfigSchema, ValidationResult } from './contracts';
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
export declare function validateConfig<T extends object>(schema: ConfigSchema<T>, raw: unknown): ValidationResult;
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
export declare function describeValidationResult(result: ValidationResult): string;
