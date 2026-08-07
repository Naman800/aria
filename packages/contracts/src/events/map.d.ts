/**
 * EventPayloadMap — The central registry of every event type in the Aria platform.
 *
 * This is the single source of truth for:
 *   1. The string identifier of every event.
 *   2. The exact TypeScript type of each event's payload.
 *   3. The dispatch mode (sequential vs. parallel) for each event.
 *
 * Implements:
 *   - 06_Runtime/Runtime_Architecture.md §6 (Event System)
 *   - 07_Engineering/Repository_Architecture.md §8 (Event System Philosophy)
 *
 * --- HOW TO ADD A NEW EVENT ---
 * 1. Create (or update) a payload interface in `definitions/`.
 * 2. Add the event name → payload mapping to `EventPayloadMap`.
 * 3. Add the event name → dispatch mode to `EventDispatchMap`.
 * 4. Add the event name constant to `EventNames` in `identifiers.ts`.
 * Any step missed will produce a TypeScript compile error, by design.
 */
import { DispatchMode } from './dispatch.js';
import type { RuntimeStartedPayload, RuntimeShutdownPayload, RuntimeHeartbeatPayload, RuntimeErrorPayload } from './definitions/system.js';
import type { CharacterIntentPayload, CharacterEmotionChangedPayload } from './definitions/character.js';
import type { ViewerChatMessagePayload, ViewerSuperChatPayload, ViewerJoinPayload } from './definitions/viewer.js';
import type { StreamStartedPayload, StreamEndedPayload, StreamSceneChangedPayload, StreamRaidPayload, StreamFollowerAlertPayload } from './definitions/stream.js';
import type { StudioConfigUpdatedPayload, StudioReflectionRequestedPayload } from './definitions/studio.js';
import type { StreamEvent } from '../streaming/types.js';
/**
 * Maps every event type identifier to its strongly-typed payload.
 * The Event Bus uses this map to enforce payload type safety at compile time.
 */
export interface EventPayloadMap {
    'runtime:started': RuntimeStartedPayload;
    'runtime:shutdown': RuntimeShutdownPayload;
    'runtime:heartbeat': RuntimeHeartbeatPayload;
    'runtime:error': RuntimeErrorPayload;
    'character:intent': CharacterIntentPayload;
    'character:emotion_changed': CharacterEmotionChangedPayload;
    'viewer:chat_message': ViewerChatMessagePayload;
    'viewer:superchat': ViewerSuperChatPayload;
    'viewer:join': ViewerJoinPayload;
    'stream:started': StreamStartedPayload;
    'stream:ended': StreamEndedPayload;
    'stream:scene_changed': StreamSceneChangedPayload;
    'stream:raid': StreamRaidPayload;
    'stream:follower_alert': StreamFollowerAlertPayload;
    'stream:integration_event': StreamEvent;
    'studio:config_updated': StudioConfigUpdatedPayload;
    'studio:reflection_requested': StudioReflectionRequestedPayload;
}
/**
 * Maps every event type to its dispatch mode.
 *
 * Sequential events ensure state changes are ordered and consistent.
 * Parallel events allow independent subsystems to react concurrently.
 *
 * This record is keyed on EventPayloadMap, so adding a new event without
 * a dispatch policy produces a TypeScript compile error.
 */
export declare const EventDispatchMap: Record<keyof EventPayloadMap, DispatchMode>;
