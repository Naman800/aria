import { defineConfig } from 'vitest/config';
import path from 'path';
/**
 * Vitest configuration for @aria/memory.
 */
export default defineConfig({
    resolve: {
        alias: {
            '@aria/contracts': path.resolve(__dirname, '../contracts/src/index.ts'),
            '@aria/context-builder': path.resolve(__dirname, '../context-builder/src/index.ts'),
        },
    },
    test: {
        globals: true,
        environment: 'node',
        include: ['src/**/*.test.ts'],
    },
});
