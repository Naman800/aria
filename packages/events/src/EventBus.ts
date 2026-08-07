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

import {
  type IEventBus,
  type AriaEvent,
  type EventListener,
  type EventPayloadMap,
  type ListenerError,
  type Unsubscribe,
  DispatchMode,
  EventDispatchMap,
} from '@aria/contracts';

/** Internal listener record, supporting one-time subscriptions. */
interface ListenerEntry<T> {
  fn: EventListener<T>;
  once: boolean;
}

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

export class EventBus implements IEventBus {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private readonly listeners = new Map<string, ListenerEntry<any>[]>();
  private readonly options: EventBusOptions;

  constructor(options: EventBusOptions = {}) {
    this.options = options;
  }

  // ── Subscription ─────────────────────────────────────────────────────────

  on<K extends keyof EventPayloadMap>(
    type: K,
    listener: EventListener<EventPayloadMap[K]>,
  ): Unsubscribe {
    return this.addListener(type as string, listener, false);
  }

  once<K extends keyof EventPayloadMap>(
    type: K,
    listener: EventListener<EventPayloadMap[K]>,
  ): Unsubscribe {
    return this.addListener(type as string, listener, true);
  }

  off<K extends keyof EventPayloadMap>(
    type: K,
    listener: EventListener<EventPayloadMap[K]>,
  ): void {
    const entries = this.listeners.get(type as string);
    if (!entries) return;
    const idx = entries.findIndex((e) => e.fn === listener);
    if (idx !== -1) entries.splice(idx, 1);
    if (entries.length === 0) this.listeners.delete(type as string);
  }

  offAll(type: keyof EventPayloadMap): void {
    this.listeners.delete(type as string);
  }

  listenerCount(type: keyof EventPayloadMap): number {
    return this.listeners.get(type as string)?.length ?? 0;
  }

  // ── Dispatch ─────────────────────────────────────────────────────────────

  async emit<K extends keyof EventPayloadMap>(
    event: AriaEvent<EventPayloadMap[K]>,
  ): Promise<void> {
    const entries = this.getAndCloneEntries(event.type);
    if (!entries.length) return;

    const mode = EventDispatchMap[event.type as K] ?? DispatchMode.Parallel;

    if (mode === DispatchMode.Sequential) {
      await this.dispatchSequential(event, entries);
    } else {
      await this.dispatchParallel(event, entries);
    }
  }

  emitSync<K extends keyof EventPayloadMap>(event: AriaEvent<EventPayloadMap[K]>): void {
    // Fire-and-forget: emit async in the background, errors still isolated.
    void this.emit(event);
  }

  // ── Private Helpers ───────────────────────────────────────────────────────

  private addListener(type: string, fn: EventListener<any>, once: boolean): Unsubscribe {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    const entry: ListenerEntry<any> = { fn, once };
    this.listeners.get(type)!.push(entry);

    return () => {
      const entries = this.listeners.get(type);
      if (!entries) return;
      const idx = entries.indexOf(entry);
      if (idx !== -1) entries.splice(idx, 1);
      if (entries.length === 0) this.listeners.delete(type);
    };
  }

  /**
   * Returns a snapshot of listeners for the given type, removing `once`
   * entries from the live array before dispatching to prevent double-fire
   * if the same listener somehow triggers a re-entrant emit.
   */
  private getAndCloneEntries(type: string): ListenerEntry<any>[] {
    const entries = this.listeners.get(type);
    if (!entries || entries.length === 0) return [];

    // Snapshot the list
    const snapshot = [...entries];

    // Remove once-listeners from the live list immediately
    const remaining = entries.filter((e) => !e.once);
    if (remaining.length === 0) {
      this.listeners.delete(type);
    } else {
      this.listeners.set(type, remaining);
    }

    return snapshot;
  }

  private async dispatchSequential(
    event: AriaEvent<any>,
    entries: ListenerEntry<any>[],
  ): Promise<void> {
    for (const entry of entries) {
      await this.safeCall(entry.fn, event);
    }
  }

  private async dispatchParallel(
    event: AriaEvent<any>,
    entries: ListenerEntry<any>[],
  ): Promise<void> {
    await Promise.allSettled(entries.map((entry) => this.safeCall(entry.fn, event)));
  }

  private async safeCall(
    listener: EventListener<any>,
    event: AriaEvent<any>,
  ): Promise<void> {
    try {
      await listener(event);
    } catch (error) {
      this.options.onListenerError?.({ eventType: event.type, error });
    }
  }
}
