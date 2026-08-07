/**
 * Maps abstract emotion names to generic voice profiles.
 * These act as the default modifiers for speech synthesis.
 */
export class EmotionVoiceMapper {
    static PROFILES = {
        'Happy': {
            emotion: 'Happy',
            speed: 1.1,
            pitch: 1.0, // e.g. normal pitch (assuming 1.0 is baseline, or offset 0. We'll use 0.0 for pitch offsets or 1.0 for multipliers depending on provider interpretation. Let's use 0.0 offset/1.0 multiplier as baseline. We'll treat 1.0 as baseline multiplier for pitch.)
            volume: 1.0,
            pauseLength: 0.9,
            emphasis: 1.2,
            breathiness: 0.1,
        },
        'Excited': {
            emotion: 'Excited',
            speed: 1.25,
            pitch: 1.2,
            volume: 1.1,
            pauseLength: 0.7,
            emphasis: 1.5,
            breathiness: 0.3,
        },
        'Thinking': {
            emotion: 'Thinking',
            speed: 0.85,
            pitch: 0.9,
            volume: 0.9,
            pauseLength: 1.5,
            emphasis: 0.8,
            breathiness: 0.2,
        },
        'Sad': {
            emotion: 'Sad',
            speed: 0.8,
            pitch: 0.8,
            volume: 0.7,
            pauseLength: 1.8,
            emphasis: 0.5,
            breathiness: 0.6,
        },
        'Angry': {
            emotion: 'Angry',
            speed: 1.15,
            pitch: 0.85,
            volume: 1.2,
            pauseLength: 0.8,
            emphasis: 1.6,
            breathiness: 0.5,
        },
        'Teasing': {
            emotion: 'Teasing',
            speed: 0.95,
            pitch: 1.1,
            volume: 1.0,
            pauseLength: 1.2,
            emphasis: 1.3,
            breathiness: 0.4,
        },
        'Neutral': {
            emotion: 'Neutral',
            speed: 1.0,
            pitch: 1.0,
            volume: 1.0,
            pauseLength: 1.0,
            emphasis: 1.0,
            breathiness: 0.0,
        }
    };
    /**
     * Retrieve the voice profile for a given emotion.
     * Falls back to Neutral if the emotion is unknown.
     */
    static getProfile(emotion) {
        // Exact match
        if (this.PROFILES[emotion]) {
            return this.PROFILES[emotion];
        }
        // Case-insensitive match
        const lowerEmotion = emotion.toLowerCase();
        for (const [key, profile] of Object.entries(this.PROFILES)) {
            if (key.toLowerCase() === lowerEmotion) {
                return profile;
            }
        }
        return this.PROFILES['Neutral'];
    }
}
