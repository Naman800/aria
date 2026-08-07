import { AnimationPackage, AnimationPriority, BehaviorState, EmotionState, AnimationSequence } from '@aria/contracts';
import { createLogger } from '@aria/logger';
import { BehaviorStateMachine } from './BehaviorStateMachine';
import { AnimationScheduler } from './AnimationScheduler';
import { IdleController } from './IdleController';
import { EmotionMapper } from './EmotionMapper';
import { TransitionManager } from './TransitionManager';

const logger = createLogger().child({ scope: 'AnimationDirector' });

export class AnimationDirector {
    private stateMachine: BehaviorStateMachine;
    private scheduler: AnimationScheduler;
    private idleController: IdleController;
    private emotionMapper: EmotionMapper;
    private transitionManager: TransitionManager;

    private isSpeaking: boolean = false;
    private currentEnergy: number = 0.5;

    constructor() {
        this.stateMachine = new BehaviorStateMachine();
        this.scheduler = new AnimationScheduler();
        this.idleController = new IdleController(this.scheduler);
        this.emotionMapper = new EmotionMapper();
        this.transitionManager = new TransitionManager();
        
        this.stateMachine.forceState('Idle');
    }

    public start(): void {
        logger.info('Starting Animation Director');
        this.idleController.start();
    }

    public stop(): void {
        logger.info('Stopping Animation Director');
        this.idleController.stop();
        this.scheduler.clear();
    }

    public handleEmotionChange(emotion: EmotionState): void {
        const sequence = this.emotionMapper.mapEmotionToSequence(emotion);
        if (sequence) {
            this.scheduler.schedule(sequence);
        }
    }

    public handleSpeechStart(): void {
        this.isSpeaking = true;
        if (this.stateMachine.transitionTo('Speaking')) {
            // Optional: Schedule conversational gestures here
        }
    }

    public handleSpeechEnd(): void {
        this.isSpeaking = false;
        this.stateMachine.transitionTo('Idle');
    }

    public queueSequence(sequence: AnimationSequence): void {
        this.scheduler.schedule(sequence);
    }

    public generateOutputFrame(now: number): AnimationPackage | null {
        this.idleController.tick(now);
        const sequence = this.scheduler.tick();

        // Check if current sequence is done (mock logic for frame generation)
        if (sequence) {
            // A real implementation would process the duration of intents
            // and clear the sequence from the scheduler once completed.
            // For now, we simulate pulling the current intents.
            return {
                timeline: [{
                    timestampMs: now,
                    intents: sequence.intents
                }],
                behaviorState: this.stateMachine.getState(),
                metadata: {
                    energyLevel: this.currentEnergy,
                    isSpeaking: this.isSpeaking
                }
            };
        }

        return null;
    }
}
