import { defineConfig } from 'vitest/config';
import path from 'path';
/**
 * Vitest configuration for @aria/emotion.
 *
 * The `resolve.alias` entries map workspace package names to their TypeScript
 * source directly, bypassing the need for a `pnpm build` step before running
 * tests. In production, the compiled `dist/` output is used instead.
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
