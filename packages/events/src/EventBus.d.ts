/**
 * EventBus — Concrete implementation of IEventBus.
 *
 * Responsibilities (and ONLY these):
 *   1. Registering listeners.
 *   2. Removing listeners.
 *   3. Dispatching events to matching listeners.
 *   4. Isolating listener failures so one error cannot stop others.
 *
 * The EventBus does NOT:
 *   - Generate events (see createEvent.ts).
 *   - Log directly (accepts an optional error handler for host wiring).
 *   - Know anything about character logic, AI, or streaming.
 *
 * Implements:
 *   - 06_Runtime/Runtime_Architecture.md §6 (Event System)
 *   - 07_Engineering/Repository_Architecture.md §8 (Event System Philosophy)
 */
import { type IEventBus, type AriaEvent, type EventListener, type EventPayloadMap, type ListenerError, type Unsubscribe } from '@aria/contracts';
export interface EventBusOptions {
    /**
     * Optional callback invoked whenever a listener throws.
     * The EventBus itself never re-throws listener errors.
     *
     * Wiring example (in apps/aria-runtime):
     *   new EventBus({ onListenerError: (e) => logger.error(e) })
     *
     * This keeps the EventBus independent of the Logger package.
     */
    onListenerError?: (error: ListenerError) => void;
}
export declare class EventBus implements IEventBus {
    private readonly listeners;
    private readonly options;
    constructor(options?: EventBusOptions);
    on<K extends keyof EventPayloadMap>(type: K, listener: EventListener<EventPayloadMap[K]>): Unsubscribe;
    once<K extends keyof EventPayloadMap>(type: K, listener: EventListener<EventPayloadMap[K]>): Unsubscribe;
    off<K extends keyof EventPayloadMap>(type: K, listener: EventListener<EventPayloadMap[K]>): void;
    offAll(type: keyof EventPayloadMap): void;
    listenerCount(type: keyof EventPayloadMap): number;
    emit<K extends keyof EventPayloadMap>(event: AriaEvent<EventPayloadMap[K]>): Promise<void>;
    emitSync<K extends keyof EventPayloadMap>(event: AriaEvent<EventPayloadMap[K]>): void;
    private addListener;
    /**
     * Returns a snapshot of listeners for the given type, removing `once`
     * entries from the live array before dispatching to prevent double-fire
     * if the same listener somehow triggers a re-entrant emit.
     */
    private getAndCloneEntries;
    private dispatchSequential;
    private dispatchParallel;
    private safeCall;
}
