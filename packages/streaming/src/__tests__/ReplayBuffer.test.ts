import { describe, it, expect, beforeEach } from 'vitest';
import { ReplayBuffer } from '../session/ReplayBuffer';
import { StreamEvent } from '@aria/contracts';

describe('ReplayBuffer', () => {
    it('should push events and return them', () => {
        const buffer = new ReplayBuffer(10);
        const event = { type: 'MESSAGE' } as StreamEvent;
        
        buffer.push(event);
        const events = buffer.getEvents();
        
        expect(events.length).toBe(1);
        expect(events[0]).toBe(event);
    });

    it('should evict oldest events when capacity is exceeded', () => {
        const buffer = new ReplayBuffer(2);
        
        const e1 = { type: 'MESSAGE', metadata: { eventId: '1' } } as any as StreamEvent;
        const e2 = { type: 'MESSAGE', metadata: { eventId: '2' } } as any as StreamEvent;
        const e3 = { type: 'MESSAGE', metadata: { eventId: '3' } } as any as StreamEvent;
        
        buffer.push(e1);
        buffer.push(e2);
        buffer.push(e3); // e1 should be evicted
        
        const events = buffer.getEvents();
        expect(events.length).toBe(2);
        expect((events[0] as any).metadata.eventId).toBe('2');
        expect((events[1] as any).metadata.eventId).toBe('3');
    });

    it('should clear buffer', () => {
        const buffer = new ReplayBuffer(10);
        buffer.push({ type: 'MESSAGE' } as StreamEvent);
        buffer.clear();
        expect(buffer.getEvents().length).toBe(0);
    });
});
