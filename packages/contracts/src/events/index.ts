/**
 * @aria/contracts — Event System Public API
 *
 * Re-exports everything from the events subdomain so that consumers
 * can import from a single entry point:
 *
 *   import { EventNames, type IEventBus } from '@aria/contracts';
 */
export * from './metadata.js';
export * from './dispatch.js';
export * from './map.js';
export * from './identifiers.js';
export * from './bus.js';

// Re-export payload types so consumers don't need to drill into definitions/
export type * from './definitions/system.js';
export type * from './definitions/character.js';
export type * from './definitions/viewer.js';
export type * from './definitions/stream.js';
export type * from './definitions/studio.js';
