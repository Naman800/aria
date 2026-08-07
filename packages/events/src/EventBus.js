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
import { DispatchMode, EventDispatchMap, } from '@aria/contracts';
export class EventBus {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    listeners = new Map();
    options;
    constructor(options = {}) {
        this.options = options;
    }
    // ── Subscription ─────────────────────────────────────────────────────────
    on(type, listener) {
        return this.addListener(type, listener, false);
    }
    once(type, listener) {
        return this.addListener(type, listener, true);
    }
    off(type, listener) {
        const entries = this.listeners.get(type);
        if (!entries)
            return;
        const idx = entries.findIndex((e) => e.fn === listener);
        if (idx !== -1)
            entries.splice(idx, 1);
        if (entries.length === 0)
            this.listeners.delete(type);
    }
    offAll(type) {
        this.listeners.delete(type);
    }
    listenerCount(type) {
        return this.listeners.get(type)?.length ?? 0;
    }
    // ── Dispatch ─────────────────────────────────────────────────────────────
    async emit(event) {
        const entries = this.getAndCloneEntries(event.type);
        if (!entries.length)
            return;
        const mode = EventDispatchMap[event.type] ?? DispatchMode.Parallel;
        if (mode === DispatchMode.Sequential) {
            await this.dispatchSequential(event, entries);
        }
        else {
            await this.dispatchParallel(event, entries);
        }
    }
    emitSync(event) {
        // Fire-and-forget: emit async in the background, errors still isolated.
        void this.emit(event);
    }
    // ── Private Helpers ───────────────────────────────────────────────────────
    addListener(type, fn, once) {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, []);
        }
        const entry = { fn, once };
        this.listeners.get(type).push(entry);
        return () => {
            const entries = this.listeners.get(type);
            if (!entries)
                return;
            const idx = entries.indexOf(entry);
            if (idx !== -1)
                entries.splice(idx, 1);
            if (entries.length === 0)
                this.listeners.delete(type);
        };
    }
    /**
     * Returns a snapshot of listeners for the given type, removing `once`
     * entries from the live array before dispatching to prevent double-fire
     * if the same listener somehow triggers a re-entrant emit.
     */
    getAndCloneEntries(type) {
        const entries = this.listeners.get(type);
        if (!entries || entries.length === 0)
            return [];
        // Snapshot the list
        const snapshot = [...entries];
        // Remove once-listeners from the live list immediately
        const remaining = entries.filter((e) => !e.once);
        if (remaining.length === 0) {
            this.listeners.delete(type);
        }
        else {
            this.listeners.set(type, remaining);
        }
        return snapshot;
    }
    async dispatchSequential(event, entries) {
        for (const entry of entries) {
            await this.safeCall(entry.fn, event);
        }
    }
    async dispatchParallel(event, entries) {
        await Promise.allSettled(entries.map((entry) => this.safeCall(entry.fn, event)));
    }
    async safeCall(listener, event) {
        try {
            await listener(event);
        }
        catch (error) {
            this.options.onListenerError?.({ eventType: event.type, error });
        }
    }
}
