/**
 * @aria/contracts — Root Public API
 *
 * This package contains ZERO runtime logic and ZERO implementation.
 * It is the single source of truth for all interfaces, types, and contracts
 * shared across the Aria ecosystem.
 *
 * Implements: 07_Engineering/Repository_Architecture.md §7 (Dependency Rules)
 */
export * from './events/index.js';
export * from './emotions/index.js';
export * from './character/index.js';
export * from './performance/index.js';
export * from './conversation/index.js';
export * from './context/index.js';
export * from './llm/index.js';
export * from './response/index.js';
export * from './memory/index.js';
export * from './reflection/index.js';
export * from './speech/index.js';
export * from './animation/index.js';
export * from './streaming/index.js';
