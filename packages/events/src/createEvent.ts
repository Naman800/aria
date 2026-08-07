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

import type { AriaEvent, EventMetadata, EventPayloadMap } from '@aria/contracts';

export interface CreateEventOptions {
  /**
   * Links this event to a parent event for distributed tracing.
   * For example, a CharacterIntentEvent should carry the correlationId
   * of the ViewerChatMessageEvent that triggered it.
   */
  correlationId?: string;
}

/**
 * Creates a fully-formed AriaEvent with a generated UUID, current timestamp,
 * and the provided source identifier.
 *
 * @param type      - The event type key (use EventNames constants, not literals).
 * @param payload   - The typed event payload. TypeScript infers the correct type.
 * @param source    - The name of the module creating this event (e.g. "PerceptionSystem").
 * @param options   - Optional metadata overrides (correlationId etc.).
 */
export function createEvent<K extends keyof EventPayloadMap>(
  type: K,
  payload: EventPayloadMap[K],
  source: string,
  options: CreateEventOptions = {},
): AriaEvent<EventPayloadMap[K]> {
  const meta: EventMetadata = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    source,
    ...(options.correlationId !== undefined && { correlationId: options.correlationId }),
  };

  return {
    type: type as string,
    payload,
    meta,
  };
}
