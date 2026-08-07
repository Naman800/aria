import { describe, it, expect } from 'vitest';
import { createConfig, validateConfig, describeValidationResult, ConfigValidationError, runtimeConfigSchema, modelConfigSchema, environmentConfigSchema, creatorPreferencesConfigSchema, platformCredentialsConfigSchema, projectConfigSchema, } from '../index';
// =============================================================================
// createConfig — core factory behaviour
// =============================================================================
describe('createConfig()', () => {
    it('returns a frozen object (immutable config)', () => {
        const config = createConfig({
            schema: runtimeConfigSchema,
            raw: { modelPath: '/models/aria', voiceProfile: 'aria-v1' },
        });
        expect(Object.isFrozen(config)).toBe(true);
    });
    it('applies schema defaults for omitted optional fields', () => {
        const config = createConfig({
            schema: runtimeConfigSchema,
            raw: { modelPath: '/models/aria', voiceProfile: 'aria-v1' },
        });
        expect(config.targetFps).toBe(60);
        expect(config.headless).toBe(false);
    });
    it('preserves caller-supplied values over defaults', () => {
        const config = createConfig({
            schema: runtimeConfigSchema,
            raw: { modelPath: '/models/aria', voiceProfile: 'aria-v1', targetFps: 30, headless: true },
        });
        expect(config.targetFps).toBe(30);
        expect(config.headless).toBe(true);
    });
    it('throws ConfigValidationError in strict mode when required fields are missing', () => {
        expect(() => createConfig({ schema: runtimeConfigSchema, raw: {} })).toThrow(ConfigValidationError);
    });
    it('does NOT throw in non-strict mode even with missing required fields', () => {
        expect(() => createConfig({ schema: runtimeConfigSchema, raw: {}, strict: false })).not.toThrow();
    });
    it('ConfigValidationError carries the list of issues', () => {
        try {
            createConfig({ schema: runtimeConfigSchema, raw: {} });
        }
        catch (err) {
            expect(err).toBeInstanceOf(ConfigValidationError);
            const e = err;
            expect(e.issues.length).toBeGreaterThan(0);
            expect(e.issues[0].severity).toBe('error');
        }
    });
    it('returns correct TypeScript type for RuntimeConfig', () => {
        const config = createConfig({
            schema: runtimeConfigSchema,
            raw: { modelPath: '/models/aria', voiceProfile: 'aria-v1' },
        });
        // TypeScript compile-time check (if this builds, types are correct)
        const _modelPath = config.modelPath;
        const _fps = config.targetFps;
        expect(_modelPath).toBe('/models/aria');
        expect(_fps).toBe(60);
    });
});
// =============================================================================
// validateConfig() utility
// =============================================================================
describe('validateConfig()', () => {
    it('returns valid=true for a fully correct RuntimeConfig', () => {
        const result = validateConfig(runtimeConfigSchema, {
            modelPath: '/models/aria',
            voiceProfile: 'aria-v1',
            targetFps: 60,
            headless: false,
        });
        expect(result.valid).toBe(true);
        expect(result.issues).toHaveLength(0);
    });
    it('returns valid=false when required fields are missing', () => {
        const result = validateConfig(runtimeConfigSchema, {});
        expect(result.valid).toBe(false);
        expect(result.issues.some((i) => i.path === 'modelPath')).toBe(true);
        expect(result.issues.some((i) => i.path === 'voiceProfile')).toBe(true);
    });
    it('returns descriptive path for every invalid field', () => {
        const result = validateConfig(runtimeConfigSchema, { modelPath: '', voiceProfile: 123 });
        expect(result.issues.some((i) => i.path === 'modelPath')).toBe(true);
        expect(result.issues.some((i) => i.path === 'voiceProfile')).toBe(true);
    });
    it('validates targetFps bounds (< 1 fails)', () => {
        const result = validateConfig(runtimeConfigSchema, {
            modelPath: '/m', voiceProfile: 'v', targetFps: 0,
        });
        expect(result.valid).toBe(false);
        expect(result.issues.some((i) => i.path === 'targetFps')).toBe(true);
    });
    it('validates targetFps bounds (> 240 fails)', () => {
        const result = validateConfig(runtimeConfigSchema, {
            modelPath: '/m', voiceProfile: 'v', targetFps: 999,
        });
        expect(result.valid).toBe(false);
    });
    it('rejects non-object input', () => {
        const result = validateConfig(runtimeConfigSchema, 'not-an-object');
        expect(result.valid).toBe(false);
    });
    it('rejects null input', () => {
        const result = validateConfig(runtimeConfigSchema, null);
        expect(result.valid).toBe(false);
    });
});
// =============================================================================
// describeValidationResult()
// =============================================================================
describe('describeValidationResult()', () => {
    it('returns a clean message when config is valid', () => {
        const result = validateConfig(runtimeConfigSchema, { modelPath: '/m', voiceProfile: 'v' });
        expect(describeValidationResult(result)).toBe('Configuration is valid.');
    });
    it('returns formatted error lines for each issue', () => {
        const result = validateConfig(runtimeConfigSchema, {});
        const description = describeValidationResult(result);
        expect(description).toContain('ERROR');
        expect(description).toContain('modelPath');
    });
});
// =============================================================================
// ModelConfig schema
// =============================================================================
describe('ModelConfig schema', () => {
    it('validates a complete, correct model config', () => {
        const result = validateConfig(modelConfigSchema, {
            modelId: 'aria-live2d-v1',
            displayName: 'Aria Default',
            expressions: ['happy', 'sad'],
            motions: ['wave', 'bow'],
            blendshapeCapabilities: { eyeBlink: true, mouthOpen: false },
        });
        expect(result.valid).toBe(true);
    });
    it('applies defaults for optional fields', () => {
        const config = createConfig({
            schema: modelConfigSchema,
            raw: { modelId: 'aria-live2d-v1', displayName: 'Aria' },
        });
        expect(config.expressions).toEqual([]);
        expect(config.motions).toEqual([]);
        expect(config.blendshapeCapabilities).toEqual({});
    });
    it('rejects non-boolean blendshape values', () => {
        const result = validateConfig(modelConfigSchema, {
            modelId: 'm', displayName: 'd',
            blendshapeCapabilities: { eyeBlink: 'yes' },
        });
        expect(result.valid).toBe(false);
        expect(result.issues.some((i) => i.path.startsWith('blendshapeCapabilities'))).toBe(true);
    });
    it('rejects expressions that are not string arrays', () => {
        const result = validateConfig(modelConfigSchema, {
            modelId: 'm', displayName: 'd',
            expressions: [1, 2, 3],
        });
        expect(result.valid).toBe(false);
    });
});
// =============================================================================
// EnvironmentConfig schema
// =============================================================================
describe('EnvironmentConfig schema', () => {
    it('accepts valid nodeEnv values', () => {
        for (const env of ['development', 'production', 'test']) {
            const result = validateConfig(environmentConfigSchema, { nodeEnv: env });
            expect(result.valid).toBe(true);
        }
    });
    it('rejects invalid nodeEnv value', () => {
        const result = validateConfig(environmentConfigSchema, { nodeEnv: 'staging' });
        expect(result.valid).toBe(false);
        expect(result.issues.some((i) => i.path === 'nodeEnv')).toBe(true);
    });
    it('applies defaults when no fields are provided', () => {
        const config = createConfig({ schema: environmentConfigSchema, raw: {} });
        expect(config.nodeEnv).toBe('development');
        expect(config.debugMode).toBe(false);
        expect(config.useMockData).toBe(false);
    });
    it('preserves caller-supplied values', () => {
        const config = createConfig({
            schema: environmentConfigSchema,
            raw: { nodeEnv: 'production', debugMode: false, useMockData: false },
        });
        expect(config.nodeEnv).toBe('production');
    });
});
// =============================================================================
// CreatorPreferencesConfig schema
// =============================================================================
describe('CreatorPreferencesConfig schema', () => {
    it('validates a correct preferences config', () => {
        const result = validateConfig(creatorPreferencesConfigSchema, {
            timezone: 'Asia/Kolkata',
            language: 'en',
            defaultStreamDurationMinutes: 240,
        });
        expect(result.valid).toBe(true);
    });
    it('rejects a negative stream duration', () => {
        const result = validateConfig(creatorPreferencesConfigSchema, {
            timezone: 'UTC', language: 'en', defaultStreamDurationMinutes: -1,
        });
        expect(result.valid).toBe(false);
    });
    it('applies defaults when empty object is passed', () => {
        const config = createConfig({ schema: creatorPreferencesConfigSchema, raw: {} });
        expect(config.timezone).toBe('UTC');
        expect(config.language).toBe('en');
        expect(config.defaultStreamDurationMinutes).toBe(180);
    });
});
// =============================================================================
// PlatformCredentialsConfig schema
// =============================================================================
describe('PlatformCredentialsConfig schema', () => {
    it('is valid when no credentials are provided (all optional)', () => {
        const result = validateConfig(platformCredentialsConfigSchema, {});
        // warnings exist but no errors
        expect(result.valid).toBe(true);
        expect(result.issues.some((i) => i.severity === 'warning')).toBe(true);
    });
    it('is valid with some credentials supplied', () => {
        const result = validateConfig(platformCredentialsConfigSchema, {
            twitchToken: 'oauth:abc123',
        });
        expect(result.valid).toBe(true);
    });
    it('rejects empty string credentials', () => {
        const result = validateConfig(platformCredentialsConfigSchema, {
            twitchToken: '',
        });
        expect(result.valid).toBe(false);
        expect(result.issues.some((i) => i.path === 'twitchToken')).toBe(true);
    });
});
// =============================================================================
// ProjectConfig schema
// =============================================================================
describe('ProjectConfig schema', () => {
    it('validates a correct project config', () => {
        const result = validateConfig(projectConfigSchema, {
            name: 'Aria', version: '1.0.0',
        });
        expect(result.valid).toBe(true);
    });
    it('rejects an invalid semver string', () => {
        const result = validateConfig(projectConfigSchema, {
            name: 'Aria', version: 'not-semver',
        });
        expect(result.valid).toBe(false);
        expect(result.issues.some((i) => i.path === 'version')).toBe(true);
    });
    it('accepts pre-release semver', () => {
        const result = validateConfig(projectConfigSchema, {
            name: 'Aria', version: '2.0.0-alpha.1',
        });
        expect(result.valid).toBe(true);
    });
    it('applies defaults (name and version)', () => {
        const config = createConfig({ schema: projectConfigSchema, raw: {} });
        expect(config.name).toBe('Aria');
        expect(config.version).toBe('0.0.0');
    });
});
// =============================================================================
// Immutability guarantee
// =============================================================================
describe('Immutability', () => {
    it('throws in strict mode when trying to mutate frozen config', () => {
        const config = createConfig({
            schema: environmentConfigSchema,
            raw: { nodeEnv: 'development' },
        });
        expect(() => {
            config.nodeEnv = 'production';
        }).toThrow(TypeError);
    });
});
// =============================================================================
// Edge cases
// =============================================================================
describe('Edge cases', () => {
    it('handles extra unknown keys in raw input without errors', () => {
        const result = validateConfig(runtimeConfigSchema, {
            modelPath: '/m',
            voiceProfile: 'v',
            unknownKey: 'unexpected',
        });
        // Extra keys do not cause validation errors — strict typing is compile-time
        expect(result.valid).toBe(true);
    });
    it('ConfigValidationError has correct name property', () => {
        try {
            createConfig({ schema: runtimeConfigSchema, raw: {} });
        }
        catch (err) {
            expect(err.name).toBe('ConfigValidationError');
        }
    });
    it('ConfigValidationError message includes issue count', () => {
        try {
            createConfig({ schema: runtimeConfigSchema, raw: {} });
        }
        catch (err) {
            expect(err.message).toMatch(/\d+ error/);
        }
    });
    describe('avatar config validation', () => {
        it('accepts correct live2d avatar config', () => {
            const result = validateConfig(runtimeConfigSchema, {
                modelPath: '/m',
                voiceProfile: 'v',
                avatar: { renderer: 'live2d', character: 'alexia', outfit: 'default' },
            });
            expect(result.valid).toBe(true);
        });
        it('accepts correct pixi avatar config', () => {
            const result = validateConfig(runtimeConfigSchema, {
                modelPath: '/m',
                voiceProfile: 'v',
                avatar: { renderer: 'pixi' },
            });
            expect(result.valid).toBe(true);
        });
        it('rejects invalid avatar renderer', () => {
            const result = validateConfig(runtimeConfigSchema, {
                modelPath: '/m',
                voiceProfile: 'v',
                avatar: { renderer: 'invalid-renderer' },
            });
            expect(result.valid).toBe(false);
            expect(result.issues.some(i => i.path === 'avatar.renderer')).toBe(true);
        });
        it('rejects non-object avatar property', () => {
            const result = validateConfig(runtimeConfigSchema, {
                modelPath: '/m',
                voiceProfile: 'v',
                avatar: 'not-an-object',
            });
            expect(result.valid).toBe(false);
            expect(result.issues.some(i => i.path === 'avatar')).toBe(true);
        });
        it('applies defaults to avatar if omitted', () => {
            const config = createConfig({
                schema: runtimeConfigSchema,
                raw: { modelPath: '/m', voiceProfile: 'v' },
            });
            expect(config.avatar).toBeDefined();
            expect(config.avatar?.renderer).toBe('live2d');
            expect(config.avatar?.character).toBe('alexia');
            expect(config.avatar?.outfit).toBe('default');
        });
    });
});
