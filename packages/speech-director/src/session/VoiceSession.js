import { SpeechMetricsTracker } from '../metrics/SpeechMetricsTracker.js';
export class VoiceSession {
    provider;
    cache;
    metricsTracker;
    outputFormat;
    currentState;
    isClosed = false;
    constructor(options) {
        this.provider = options.provider;
        this.cache = options.cache;
        this.outputFormat = options.outputFormat;
        this.metricsTracker = new SpeechMetricsTracker(options.provider.id);
        this.currentState = Object.freeze({
            sessionId: options.sessionId,
            streamId: options.streamId,
            providerLocked: true,
            createdAt: Date.now(),
            language: options.language,
            providerId: options.provider.id,
            voiceId: options.voiceId,
            currentEmotionProfile: options.initialEmotionProfile,
        });
    }
    /**
     * Retrieves the current session state.
     */
    getState() {
        return this.currentState;
    }
    /**
     * Update the active emotion profile.
     */
    updateEmotion(emotionProfile) {
        if (this.isClosed)
            throw new Error('Session is closed');
        this.currentState = Object.freeze({
            ...this.currentState,
            currentEmotionProfile: emotionProfile,
        });
    }
    /**
     * Synthesize text into speech, utilizing the cache if available.
     */
    async speak(text) {
        if (this.isClosed)
            throw new Error('Session is closed');
        const profile = this.currentState.currentEmotionProfile;
        const cacheParams = {
            providerId: this.currentState.providerId,
            voiceId: this.currentState.voiceId,
            language: this.currentState.language,
            emotionProfile: profile,
            audioFormat: this.outputFormat,
            text,
        };
        // Check Cache
        const cached = await this.cache.get(cacheParams);
        if (cached) {
            this.metricsTracker.recordCacheHit();
            return cached;
        }
        this.metricsTracker.recordCacheMiss();
        // Call Provider
        const startTime = Date.now();
        try {
            const output = await this.provider.synthesize(text, profile, this.currentState.voiceId);
            const latency = Date.now() - startTime;
            this.metricsTracker.recordSynthesis(latency, output.durationMs);
            await this.cache.set(cacheParams, output);
            return output;
        }
        catch (error) {
            this.metricsTracker.recordFailure();
            throw error;
        }
    }
    /**
     * Get metrics for the session.
     */
    getMetrics(queueMetrics) {
        return this.metricsTracker.getMetrics(queueMetrics);
    }
    /**
     * Close the session, unlocking the provider (conceptually).
     */
    close() {
        this.isClosed = true;
    }
}
