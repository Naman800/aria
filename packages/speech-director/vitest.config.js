import { defineConfig } from 'vitest/config';
import path from 'path';
/**
 * Vitest configuration for @aria/speech-director.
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
