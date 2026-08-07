import { describe, it, expect } from 'vitest';
import { ReplayBuffer } from '../session/ReplayBuffer';
describe('ReplayBuffer', () => {
    it('should push events and return them', () => {
        const buffer = new ReplayBuffer(10);
        const event = { type: 'MESSAGE' };
        buffer.push(event);
        const events = buffer.getEvents();
        expect(events.length).toBe(1);
        expect(events[0]).toBe(event);
    });
    it('should evict oldest events when capacity is exceeded', () => {
        const buffer = new ReplayBuffer(2);
        const e1 = { type: 'MESSAGE', metadata: { eventId: '1' } };
        const e2 = { type: 'MESSAGE', metadata: { eventId: '2' } };
        const e3 = { type: 'MESSAGE', metadata: { eventId: '3' } };
        buffer.push(e1);
        buffer.push(e2);
        buffer.push(e3); // e1 should be evicted
        const events = buffer.getEvents();
        expect(events.length).toBe(2);
        expect(events[0].metadata.eventId).toBe('2');
        expect(events[1].metadata.eventId).toBe('3');
    });
    it('should clear buffer', () => {
        const buffer = new ReplayBuffer(10);
        buffer.push({ type: 'MESSAGE' });
        buffer.clear();
        expect(buffer.getEvents().length).toBe(0);
    });
});
