import { BehaviorState } from '@aria/contracts';
export declare class BehaviorStateMachine {
    private currentState;
    getState(): BehaviorState;
    transitionTo(newState: BehaviorState): boolean;
    forceState(newState: BehaviorState): void;
}
