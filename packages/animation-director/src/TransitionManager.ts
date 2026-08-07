import { BehaviorState } from '@aria/contracts';

export class TransitionManager {
    public getTransitionDuration(from: BehaviorState, to: BehaviorState): number {
        if (from === 'Idle' && to === 'Thinking') return 800;
        if (from === 'Thinking' && to === 'Speaking') return 300;
        if (from === 'Speaking' && to === 'Laughing') return 200;
        if (from === 'Laughing' && to === 'Idle') return 1200;
        
        // Default transition time
        return 500;
    }
}
