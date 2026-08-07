/**
 * Vitest configuration for @aria/aria-runtime.
 *
 * Resolve aliases map workspace package names to their TypeScript source so
 * tests run without a prior `pnpm build` step across all dependency packages.
 */
declare const _default: import("vite").UserConfig;
export default _default;
