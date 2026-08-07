import { AnimationSequence } from '@aria/contracts';
export declare class AnimationScheduler {
    private queue;
    private currentSequence;
    private lastPlayed;
    schedule(sequence: AnimationSequence): void;
    tick(): AnimationSequence | null;
    completeCurrent(): void;
    clear(): void;
    hasPending(): boolean;
}
