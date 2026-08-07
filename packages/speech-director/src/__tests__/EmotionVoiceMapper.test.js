/**
 * EmotionVoiceMapper.test.ts
 */
import { describe, it, expect } from 'vitest';
import { EmotionVoiceMapper } from '../emotion/EmotionVoiceMapper.js';
describe('EmotionVoiceMapper', () => {
    it('should return Happy profile', () => {
        const profile = EmotionVoiceMapper.getProfile('Happy');
        expect(profile.emotion).toBe('Happy');
        expect(profile.speed).toBe(1.1);
    });
    it('should be case-insensitive', () => {
        const profile = EmotionVoiceMapper.getProfile('hApPy');
        expect(profile.emotion).toBe('Happy');
    });
    it('should fallback to Neutral for unknown emotions', () => {
        const profile = EmotionVoiceMapper.getProfile('UnknownEmotion');
        expect(profile.emotion).toBe('Neutral');
    });
});
