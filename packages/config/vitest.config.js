import { defineConfig } from 'vitest/config';
/**
 * Vitest configuration for @aria/config.
 * No workspace aliases needed — this package has zero runtime dependencies
 * on other Aria packages.
 */
export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['src/**/*.test.ts'],
        coverage: {
            provider: 'v8',
            thresholds: { lines: 90, functions: 90, branches: 85 },
        },
    },
});
