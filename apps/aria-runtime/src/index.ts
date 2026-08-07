/**
 * @aria/aria-runtime — Public API
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §4 (Runtime Lifecycle)
 *
 * Entry point for the Aria Runtime Bootstrap.
 * Use createRuntime() to assemble the dependency graph and manage lifecycle.
 */
export { createRuntime } from './createRuntime';
export { Runtime } from './Runtime';
export { RuntimeOrchestrator } from './orchestration/RuntimeOrchestrator.js';
export type { IRuntime, RuntimeContext, RuntimeState, RuntimeOptions, RuntimeInitError } from './contracts';

