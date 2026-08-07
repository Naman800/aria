/**
 * IEventBus interface — the public contract for the Event Bus.
 *
 * All concrete implementations (e.g. the in-process EventBus in packages/events)
 * must satisfy this interface. The interface is defined here so that every
 * package can depend on the abstraction without depending on the implementation.
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §6 (Event System)
 * Implements: 07_Engineering/Repository_Architecture.md §8 (Event System Philosophy)
 */
import type { AriaEvent } from './metadata.js';
import type { EventPayloadMap } from './map.js';
/** A function that handles an incoming event. May be async. */
export type EventListener<T> = (event: AriaEvent<T>) => void | Promise<void>;
/** Calling the returned function removes the listener from the bus. */
export type Unsubscribe = () => void;
/**
 * A structured error reported when a listener throws unexpectedly.
 * The Event Bus does not re-throw listener errors; it routes them here
 * so that the host application can forward them to the logger.
 */
export interface ListenerError {
    /** The event type that was being dispatched when the error occurred. */
    eventType: string;
    /** The original error thrown by the listener. */
    error: unknown;
}
/**
 * The central communication contract for the Aria platform.
 *
 * All keys of EventPayloadMap are valid event types.
 * The generic constraint provides compile-time payload safety.
 *
 * Design note: the interface is intentionally open for future additions
 * (e.g. priority, middleware, namespaces) without breaking existing callers.
 */
export interface IEventBus {
    /**
     * Asynchronously dispatches an event.
     * Dispatch mode (sequential vs parallel) is determined by EventDispatchMap.
     * Listener errors are isolated — one failing listener does not stop others.
     */
    emit<K extends keyof EventPayloadMap>(event: AriaEvent<EventPayloadMap[K]>): Promise<void>;
    /**
     * Synchronously dispatches an event. Async listeners are fire-and-forget.
     * Prefer emit() wherever possible. Use emitSync() only for lifecycle hooks
     * where awaiting the Promise is not feasible (e.g. inside a synchronous
     * animation frame callback).
     */
    emitSync<K extends keyof EventPayloadMap>(event: AriaEvent<EventPayloadMap[K]>): void;
    /** Subscribe a persistent listener to an event type. Returns an unsubscribe fn. */
    on<K extends keyof EventPayloadMap>(type: K, listener: EventListener<EventPayloadMap[K]>): Unsubscribe;
    /**
     * Subscribe a one-time listener. The listener is automatically removed
     * after its first invocation, preventing memory leaks.
     */
    once<K extends keyof EventPayloadMap>(type: K, listener: EventListener<EventPayloadMap[K]>): Unsubscribe;
    /** Remove a specific listener from an event type. */
    off<K extends keyof EventPayloadMap>(type: K, listener: EventListener<EventPayloadMap[K]>): void;
    /** Remove ALL listeners for an event type. Use with care. */
    offAll(type: keyof EventPayloadMap): void;
    /** Returns the number of active listeners registered for an event type. */
    listenerCount(type: keyof EventPayloadMap): number;
}
