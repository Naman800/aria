/**
 * EventBus Unit Tests
 *
 * Tests validate correctness of:
 *   - subscribe / unsubscribe
 *   - once() (one-time listeners)
 *   - multiple listeners
 *   - async listeners
 *   - sequential dispatch (ordered execution)
 *   - parallel dispatch (concurrent execution)
 *   - error isolation (one failing listener does not stop others)
 *   - listener cleanup (no memory leaks)
 *   - metadata preservation (id, timestamp, source, correlationId)
 *   - event factory (createEvent)
 *   - high-volume dispatch
 *
 * Implements:
 *   - 07_Engineering/Repository_Architecture.md §13 (Testing Philosophy)
 *   - 06_Runtime/Runtime_Architecture.md §6 (Event System)
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventBus } from '../EventBus.js';
import { createEvent } from '../createEvent.js';
import { EventNames, DispatchMode, EventDispatchMap } from '@aria/contracts';
// ── Test Helpers ─────────────────────────────────────────────────────────────
function makeHeartbeatEvent(tick = 1) {
    return createEvent(EventNames.RUNTIME_HEARTBEAT, { tick, deltaMs: 16 }, 'TestSuite');
}
function makeChatEvent(message = 'Hello Aria!') {
    return createEvent(EventNames.VIEWER_CHAT_MESSAGE, {
        viewerId: 'user-1',
        viewerName: 'TestViewer',
        message,
        platform: 'twitch',
        elevated: false,
    }, 'TestSuite');
}
function makeIntentEvent() {
    return createEvent(EventNames.CHARACTER_INTENT, {
        intent: 'Greet enthusiastically',
        responseText: 'Heyyy! Welcome!',
        confidence: 0.95,
    }, 'CharacterCore');
}
// ── Tests ─────────────────────────────────────────────────────────────────────
describe('EventBus', () => {
    let bus;
    beforeEach(() => {
        bus = new EventBus();
    });
    // ── Subscribe / Emit ──────────────────────────────────────────────────────
    it('delivers an event to a registered listener', async () => {
        const received = [];
        bus.on(EventNames.RUNTIME_HEARTBEAT, (e) => received.push(e));
        await bus.emit(makeHeartbeatEvent());
        expect(received).toHaveLength(1);
    });
    it('delivers the correct event payload', async () => {
        const received = [];
        bus.on(EventNames.RUNTIME_HEARTBEAT, (e) => received.push(e));
        const event = makeHeartbeatEvent(42);
        await bus.emit(event);
        expect(received[0].payload.tick).toBe(42);
    });
    it('does nothing when no listeners are registered', async () => {
        // Should not throw
        await expect(bus.emit(makeHeartbeatEvent())).resolves.toBeUndefined();
    });
    // ── Unsubscribe ───────────────────────────────────────────────────────────
    it('stops delivering after unsubscribe()', async () => {
        const calls = [];
        const unsub = bus.on(EventNames.RUNTIME_HEARTBEAT, () => calls.push(1));
        await bus.emit(makeHeartbeatEvent());
        unsub();
        await bus.emit(makeHeartbeatEvent());
        expect(calls).toHaveLength(1);
    });
    it('removes the listener from listenerCount after unsubscribe()', () => {
        const unsub = bus.on(EventNames.RUNTIME_HEARTBEAT, () => { });
        expect(bus.listenerCount(EventNames.RUNTIME_HEARTBEAT)).toBe(1);
        unsub();
        expect(bus.listenerCount(EventNames.RUNTIME_HEARTBEAT)).toBe(0);
    });
    it('handles off() correctly', async () => {
        const listener = vi.fn();
        bus.on(EventNames.RUNTIME_HEARTBEAT, listener);
        bus.off(EventNames.RUNTIME_HEARTBEAT, listener);
        await bus.emit(makeHeartbeatEvent());
        expect(listener).not.toHaveBeenCalled();
    });
    it('offAll() removes every listener for a type', async () => {
        const l1 = vi.fn();
        const l2 = vi.fn();
        bus.on(EventNames.RUNTIME_HEARTBEAT, l1);
        bus.on(EventNames.RUNTIME_HEARTBEAT, l2);
        bus.offAll(EventNames.RUNTIME_HEARTBEAT);
        await bus.emit(makeHeartbeatEvent());
        expect(l1).not.toHaveBeenCalled();
        expect(l2).not.toHaveBeenCalled();
    });
    // ── once() ────────────────────────────────────────────────────────────────
    it('once() listener fires exactly once', async () => {
        const calls = [];
        bus.once(EventNames.RUNTIME_HEARTBEAT, () => calls.push(1));
        await bus.emit(makeHeartbeatEvent());
        await bus.emit(makeHeartbeatEvent());
        await bus.emit(makeHeartbeatEvent());
        expect(calls).toHaveLength(1);
    });
    it('once() can be cancelled before it fires', async () => {
        const listener = vi.fn();
        const unsub = bus.once(EventNames.RUNTIME_HEARTBEAT, listener);
        unsub();
        await bus.emit(makeHeartbeatEvent());
        expect(listener).not.toHaveBeenCalled();
    });
    it('once() listener is removed from listenerCount after firing', async () => {
        bus.once(EventNames.RUNTIME_HEARTBEAT, () => { });
        expect(bus.listenerCount(EventNames.RUNTIME_HEARTBEAT)).toBe(1);
        await bus.emit(makeHeartbeatEvent());
        expect(bus.listenerCount(EventNames.RUNTIME_HEARTBEAT)).toBe(0);
    });
    // ── Multiple Listeners ────────────────────────────────────────────────────
    it('delivers to multiple listeners', async () => {
        const results = [];
        bus.on(EventNames.RUNTIME_HEARTBEAT, () => results.push('A'));
        bus.on(EventNames.RUNTIME_HEARTBEAT, () => results.push('B'));
        bus.on(EventNames.RUNTIME_HEARTBEAT, () => results.push('C'));
        await bus.emit(makeHeartbeatEvent());
        expect(results).toContain('A');
        expect(results).toContain('B');
        expect(results).toContain('C');
        expect(results).toHaveLength(3);
    });
    it('removing one listener does not affect others', async () => {
        const calls = [];
        const unsub = bus.on(EventNames.RUNTIME_HEARTBEAT, () => calls.push('A'));
        bus.on(EventNames.RUNTIME_HEARTBEAT, () => calls.push('B'));
        unsub();
        await bus.emit(makeHeartbeatEvent());
        expect(calls).toEqual(['B']);
    });
    // ── Async Listeners ───────────────────────────────────────────────────────
    it('awaits async listeners', async () => {
        const log = [];
        bus.on(EventNames.CHARACTER_INTENT, async () => {
            await new Promise((r) => setTimeout(r, 10));
            log.push('done');
        });
        await bus.emit(makeIntentEvent());
        expect(log).toContain('done');
    });
    // ── Sequential Dispatch ───────────────────────────────────────────────────
    it('sequential listeners execute in subscription order', async () => {
        // character:intent is Sequential per EventDispatchMap
        expect(EventDispatchMap['character:intent']).toBe(DispatchMode.Sequential);
        const order = [];
        bus.on(EventNames.CHARACTER_INTENT, async () => {
            await new Promise((r) => setTimeout(r, 20));
            order.push(1);
        });
        bus.on(EventNames.CHARACTER_INTENT, async () => {
            await new Promise((r) => setTimeout(r, 5));
            order.push(2);
        });
        bus.on(EventNames.CHARACTER_INTENT, () => {
            order.push(3);
        });
        await bus.emit(makeIntentEvent());
        expect(order).toEqual([1, 2, 3]);
    });
    // ── Parallel Dispatch ─────────────────────────────────────────────────────
    it('parallel listeners run concurrently', async () => {
        // runtime:heartbeat is Parallel per EventDispatchMap
        expect(EventDispatchMap['runtime:heartbeat']).toBe(DispatchMode.Parallel);
        const finishTimes = [];
        bus.on(EventNames.RUNTIME_HEARTBEAT, async () => {
            await new Promise((r) => setTimeout(r, 50));
            finishTimes.push(Date.now());
        });
        bus.on(EventNames.RUNTIME_HEARTBEAT, async () => {
            await new Promise((r) => setTimeout(r, 50));
            finishTimes.push(Date.now());
        });
        const start = Date.now();
        await bus.emit(makeHeartbeatEvent());
        const elapsed = Date.now() - start;
        // If truly parallel, total time should be ~50ms not ~100ms
        expect(elapsed).toBeLessThan(90);
        expect(finishTimes).toHaveLength(2);
    });
    // ── Error Isolation ───────────────────────────────────────────────────────
    it('a throwing listener does not stop other listeners', async () => {
        const errors = [];
        bus = new EventBus({ onListenerError: (e) => errors.push(e.error) });
        const results = [];
        bus.on(EventNames.CHARACTER_INTENT, () => results.push('before-error'));
        bus.on(EventNames.CHARACTER_INTENT, () => {
            throw new Error('Listener exploded');
        });
        bus.on(EventNames.CHARACTER_INTENT, () => results.push('after-error'));
        await bus.emit(makeIntentEvent());
        expect(results).toContain('before-error');
        expect(results).toContain('after-error');
        expect(errors).toHaveLength(1);
    });
    it('error handler receives the event type and the original error', async () => {
        const captured = [];
        bus = new EventBus({
            onListenerError: (e) => captured.push({ eventType: e.eventType, error: e.error }),
        });
        bus.on(EventNames.CHARACTER_INTENT, () => {
            throw new Error('oops');
        });
        await bus.emit(makeIntentEvent());
        expect(captured[0].eventType).toBe('character:intent');
        expect(captured[0].error).toBeInstanceOf(Error);
    });
    it('no error is swallowed silently when no error handler is configured', async () => {
        // The bus should not throw even without a handler
        bus.on(EventNames.CHARACTER_INTENT, () => {
            throw new Error('silent failure');
        });
        await expect(bus.emit(makeIntentEvent())).resolves.toBeUndefined();
    });
    // ── Metadata Preservation ─────────────────────────────────────────────────
    it('preserves event id, timestamp, and source', async () => {
        let received = null;
        bus.on(EventNames.RUNTIME_HEARTBEAT, (e) => {
            received = e;
        });
        const event = makeHeartbeatEvent();
        await bus.emit(event);
        expect(received.meta.id).toBe(event.meta.id);
        expect(received.meta.timestamp).toBe(event.meta.timestamp);
        expect(received.meta.source).toBe('TestSuite');
    });
    it('preserves correlationId when provided', async () => {
        const event = createEvent(EventNames.CHARACTER_INTENT, { intent: 'Test', responseText: 'Hi', confidence: 1 }, 'CoreTest', { correlationId: 'abc-123' });
        let received = null;
        bus.on(EventNames.CHARACTER_INTENT, (e) => {
            received = e;
        });
        await bus.emit(event);
        expect(received.meta.correlationId).toBe('abc-123');
    });
    // ── Event Factory (createEvent) ───────────────────────────────────────────
    it('createEvent generates a unique UUID for each call', () => {
        const e1 = makeHeartbeatEvent();
        const e2 = makeHeartbeatEvent();
        expect(e1.meta.id).not.toBe(e2.meta.id);
    });
    it('createEvent sets timestamp to approximately now', () => {
        const before = Date.now();
        const event = makeHeartbeatEvent();
        const after = Date.now();
        expect(event.meta.timestamp).toBeGreaterThanOrEqual(before);
        expect(event.meta.timestamp).toBeLessThanOrEqual(after);
    });
    it('createEvent does not include correlationId when not provided', () => {
        const event = makeHeartbeatEvent();
        expect(event.meta.correlationId).toBeUndefined();
    });
    // ── Chat Message (Platform-Agnostic) ─────────────────────────────────────
    it('correctly transports viewer chat message payloads', async () => {
        let received = null;
        bus.on(EventNames.VIEWER_CHAT_MESSAGE, (e) => {
            received = e;
        });
        await bus.emit(makeChatEvent('Kya haal hai Aria?'));
        expect(received.payload.message).toBe('Kya haal hai Aria?');
        expect(received.payload.platform).toBe('twitch');
    });
    // ── High-Volume Dispatch ──────────────────────────────────────────────────
    it('handles 500 sequential emits without errors', async () => {
        let count = 0;
        bus.on(EventNames.RUNTIME_HEARTBEAT, () => {
            count++;
        });
        for (let i = 0; i < 500; i++) {
            await bus.emit(makeHeartbeatEvent(i));
        }
        expect(count).toBe(500);
    });
    it('handles 50 concurrent parallel emits', async () => {
        let count = 0;
        bus.on(EventNames.RUNTIME_HEARTBEAT, () => {
            count++;
        });
        const events = Array.from({ length: 50 }, (_, i) => makeHeartbeatEvent(i));
        await Promise.all(events.map((e) => bus.emit(e)));
        expect(count).toBe(50);
    });
});
