/**
 * Vitest configuration for @aria/emotion.
 *
 * The `resolve.alias` entries map workspace package names to their TypeScript
 * source directly, bypassing the need for a `pnpm build` step before running
 * tests. In production, the compiled `dist/` output is used instead.
 */
declare const _default: import("vite").UserConfig;
export default _default;
