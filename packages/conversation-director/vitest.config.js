import { defineConfig } from 'vitest/config';
import path from 'path';
/**
 * Vitest configuration for @aria/conversation-director.
 *
 * Resolves @aria/contracts directly to source files so tests run
 * without requiring a pre-build step.
 */
export default defineConfig({
    resolve: {
        alias: {
            '@aria/contracts': path.resolve(__dirname, '../contracts/src/index.ts'),
        },
    },
    test: {
        globals: true,
        environment: 'node',
        include: ['src/**/*.test.ts'],
    },
});
