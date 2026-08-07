import { CreateConfigOptions, ConfigValidationError } from './contracts';

/**
 * Factory function that validates raw configuration, applies schema defaults,
 * and returns an immutable, strongly typed configuration object.
 *
 * Applications are responsible for loading raw configuration from their
 * chosen external source (e.g., process.env, a JSON file, CLI flags).
 * This function only validates and structures that input.
 *
 * @param options.schema  - The ConfigSchema governing this configuration domain.
 * @param options.raw     - Raw, untyped configuration from the calling application.
 * @param options.strict  - When true (default), throws ConfigValidationError on
 *                          validation errors. Warnings never throw.
 *
 * @returns An immutable, fully typed configuration object (Object.freeze applied).
 *
 * @throws {ConfigValidationError} When strict mode is on and validation errors exist.
 *
 * @example
 * // aria-runtime/src/startup.ts
 * import { createConfig, runtimeConfigSchema } from '@aria/config';
 *
 * const raw = {
 *   modelPath: process.env.MODEL_PATH,
 *   voiceProfile: process.env.VOICE_PROFILE,
 * };
 *
 * const config = createConfig({ schema: runtimeConfigSchema, raw });
 * // config is now: Readonly<RuntimeConfig>
 */
export function createConfig<T extends object>(options: CreateConfigOptions<T>): Readonly<T> {
  const { schema, raw, strict = true } = options;

  const result = schema.validate(raw);

  const errors = result.issues.filter((i) => i.severity === 'error');
  if (strict && errors.length > 0) {
    throw new ConfigValidationError(errors);
  }

  // Apply defaults to the raw input, merging provided values over defaults
  const rawObject = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<T>;
  const configured = schema.applyDefaults(rawObject);

  // Freeze to enforce immutability (shallow — deep nesting is the caller's concern)
  return Object.freeze(configured);
}
