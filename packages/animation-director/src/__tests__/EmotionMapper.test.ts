import { describe, it, expect } from 'vitest';
import { EmotionMapper } from '../EmotionMapper';
import { AnimationPriority } from '@aria/contracts';

describe('EmotionMapper', () => {
    it('should map excitement emotion to specific sequence', () => {
        const mapper = new EmotionMapper();
        const seq = mapper.mapEmotionToSequence({
            currentEmotion: 'excitement',
            currentIntensity: 'HIGH',
            arousal: 0.8,
            valence: 0.8,
            baselineArousal: 0.5,
            baselineValence: 0.5,
            momentum: 0,
            lastUpdated: Date.now()
        });

        expect(seq).not.toBeNull();
        expect(seq?.priority).toBe(AnimationPriority.EMOTION);
        expect(seq?.intents[0].action).toBe('Smile');
    });

    it('should return null for unknown emotion mapping', () => {
        const mapper = new EmotionMapper();
        const seq = mapper.mapEmotionToSequence({
            currentEmotion: 'neutral',
            currentIntensity: 'LOW',
            arousal: 0.5,
            valence: 0.5,
            baselineArousal: 0.5,
            baselineValence: 0.5,
            momentum: 0,
            lastUpdated: Date.now()
        });

        expect(seq).toBeNull();
    });
});
