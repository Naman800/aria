import { AnimationPackage, EmotionState, AnimationSequence } from '@aria/contracts';
export declare class AnimationDirector {
    private stateMachine;
    private scheduler;
    private idleController;
    private emotionMapper;
    private transitionManager;
    private isSpeaking;
    private currentEnergy;
    constructor();
    start(): void;
    stop(): void;
    handleEmotionChange(emotion: EmotionState): void;
    handleSpeechStart(): void;
    handleSpeechEnd(): void;
    queueSequence(sequence: AnimationSequence): void;
    generateOutputFrame(now: number): AnimationPackage | null;
}
