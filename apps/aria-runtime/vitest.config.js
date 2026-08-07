import { defineConfig } from 'vitest/config';
import path from 'path';
/**
 * Vitest configuration for @aria/aria-runtime.
 *
 * Resolve aliases map workspace package names to their TypeScript source so
 * tests run without a prior `pnpm build` step across all dependency packages.
 */
export default defineConfig({
    resolve: {
        alias: {
            '@aria/contracts': path.resolve(__dirname, '../../packages/contracts/src/index.ts'),
            '@aria/config': path.resolve(__dirname, '../../packages/config/src/index.ts'),
            '@aria/events': path.resolve(__dirname, '../../packages/events/src/index.ts'),
            '@aria/logger': path.resolve(__dirname, '../../packages/logger/src/index.ts'),
        },
    },
    test: {
        globals: true,
        environment: 'node',
        include: ['src/**/*.test.ts'],
    },
});
