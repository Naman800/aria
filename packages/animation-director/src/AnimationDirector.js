import { createLogger } from '@aria/logger';
import { BehaviorStateMachine } from './BehaviorStateMachine';
import { AnimationScheduler } from './AnimationScheduler';
import { IdleController } from './IdleController';
import { EmotionMapper } from './EmotionMapper';
import { TransitionManager } from './TransitionManager';
const logger = createLogger().child({ scope: 'AnimationDirector' });
export class AnimationDirector {
    stateMachine;
    scheduler;
    idleController;
    emotionMapper;
    transitionManager;
    isSpeaking = false;
    currentEnergy = 0.5;
    constructor() {
        this.stateMachine = new BehaviorStateMachine();
        this.scheduler = new AnimationScheduler();
        this.idleController = new IdleController(this.scheduler);
        this.emotionMapper = new EmotionMapper();
        this.transitionManager = new TransitionManager();
        this.stateMachine.forceState('Idle');
    }
    start() {
        logger.info('Starting Animation Director');
        this.idleController.start();
    }
    stop() {
        logger.info('Stopping Animation Director');
        this.idleController.stop();
        this.scheduler.clear();
    }
    handleEmotionChange(emotion) {
        const sequence = this.emotionMapper.mapEmotionToSequence(emotion);
        if (sequence) {
            this.scheduler.schedule(sequence);
        }
    }
    handleSpeechStart() {
        this.isSpeaking = true;
        if (this.stateMachine.transitionTo('Speaking')) {
            // Optional: Schedule conversational gestures here
        }
    }
    handleSpeechEnd() {
        this.isSpeaking = false;
        this.stateMachine.transitionTo('Idle');
    }
    queueSequence(sequence) {
        this.scheduler.schedule(sequence);
    }
    generateOutputFrame(now) {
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
