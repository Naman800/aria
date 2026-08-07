import { describe, it, expect } from 'vitest';
import { BehaviorStateMachine } from '../BehaviorStateMachine';

describe('BehaviorStateMachine', () => {
    it('should initialize in Loading state', () => {
        const sm = new BehaviorStateMachine();
        expect(sm.getState()).toBe('Loading');
    });

    it('should transition to Idle', () => {
        const sm = new BehaviorStateMachine();
        expect(sm.transitionTo('Idle')).toBe(true);
        expect(sm.getState()).toBe('Idle');
    });

    it('should transition from Idle to Speaking', () => {
        const sm = new BehaviorStateMachine();
        sm.forceState('Idle');
        expect(sm.transitionTo('Speaking')).toBe(true);
        expect(sm.getState()).toBe('Speaking');
    });

    it('should block invalid transition from Speaking to Sleeping', () => {
        const sm = new BehaviorStateMachine();
        sm.forceState('Speaking');
        expect(sm.transitionTo('Sleeping')).toBe(false);
        expect(sm.getState()).toBe('Speaking');
    });
});
