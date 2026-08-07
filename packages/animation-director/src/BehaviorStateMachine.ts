import { BehaviorState } from '@aria/contracts';
import { createLogger } from '@aria/logger';

const logger = createLogger().child({ scope: 'BehaviorStateMachine' });

type ValidTransitions = Record<BehaviorState, BehaviorState[]>;

const TRANSITIONS: ValidTransitions = {
    'Idle': ['Listening', 'Thinking', 'Sleeping', 'Speaking', 'Laughing'],
    'Listening': ['Thinking', 'Speaking', 'Idle'],
    'Thinking': ['Speaking', 'Confused', 'Idle'],
    'Speaking': ['Listening', 'Laughing', 'Idle', 'Thinking'],
    'Laughing': ['Speaking', 'Idle'],
    'Teasing': ['Listening', 'Idle'],
    'Surprised': ['Listening', 'Idle', 'Speaking'],
    'Confused': ['Listening', 'Idle', 'Thinking'],
    'Happy': ['Listening', 'Idle'],
    'Sad': ['Listening', 'Idle'],
    'Angry': ['Listening', 'Idle'],
    'Excited': ['Listening', 'Idle'],
    'Celebrating': ['Listening', 'Idle'],
    'Sleeping': ['Idle'],
    'Loading': ['Idle'],
    'Transitioning': ['Idle']
};

export class BehaviorStateMachine {
    private currentState: BehaviorState = 'Loading';

    public getState(): BehaviorState {
        return this.currentState;
    }

    public transitionTo(newState: BehaviorState): boolean {
        const allowed = TRANSITIONS[this.currentState];
        if (allowed && allowed.includes(newState)) {
            logger.debug(`Transitioning from ${this.currentState} to ${newState}`);
            this.currentState = newState;
            return true;
        }

        logger.warn(`Invalid transition attempted: ${this.currentState} -> ${newState}`);
        return false;
    }

    public forceState(newState: BehaviorState): void {
        logger.debug(`Forcing state from ${this.currentState} to ${newState}`);
        this.currentState = newState;
    }
}
