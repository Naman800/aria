/**
 * Core event metadata attached to every AriaEvent.
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §6 (Event System)
 */
export interface EventMetadata {
    /** Universally unique identifier for this specific event instance. */
    readonly id: string;
    /** Unix timestamp (milliseconds) at the moment of event creation. */
    readonly timestamp: number;
    /** The module or subsystem that produced this event (e.g. "PerceptionSystem"). */
    readonly source: string;
    /**
     * Optional identifier linking a chain of related events together.
     * For example: an IntentEvent produced in response to a ViewerChatEvent
     * should carry the same correlationId as the original chat event.
     */
    readonly correlationId?: string;
}
/**
 * The universal event envelope used throughout the Aria platform.
 *
 * Every event travelling on the Event Bus is wrapped in this envelope.
 * The generic parameter T represents the event-specific payload.
 */
export interface AriaEvent<T = unknown> {
    /** The event type identifier (e.g. "viewer:chat_message"). */
    readonly type: string;
    /** The event-specific data payload. */
    readonly payload: T;
    /** Contextual metadata for tracing and debugging. */
    readonly meta: EventMetadata;
}
