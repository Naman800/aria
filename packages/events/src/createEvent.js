/**
 * createEvent — Event Factory
 *
 * The Event Bus is responsible only for transporting events.
 * It does NOT construct them. This factory is the only place
 * where new events are created, ensuring consistent metadata
 * (UUID, timestamp, source) across the entire platform.
 *
 * Usage:
 *   const event = createEvent(EventNames.VIEWER_CHAT_MESSAGE, payload, 'PerceptionSystem');
 *   await eventBus.emit(event);
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §6 (Event System)
 */
/**
 * Creates a fully-formed AriaEvent with a generated UUID, current timestamp,
 * and the provided source identifier.
 *
 * @param type      - The event type key (use EventNames constants, not literals).
 * @param payload   - The typed event payload. TypeScript infers the correct type.
 * @param source    - The name of the module creating this event (e.g. "PerceptionSystem").
 * @param options   - Optional metadata overrides (correlationId etc.).
 */
export function createEvent(type, payload, source, options = {}) {
    const meta = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        source,
        ...(options.correlationId !== undefined && { correlationId: options.correlationId }),
    };
    return {
        type: type,
        payload,
        meta,
    };
}
