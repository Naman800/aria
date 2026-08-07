import { ProviderRegistry } from './provider/ProviderRegistry.js';
import { VoiceRouter } from './router/VoiceRouter.js';
import { SpeechQueue } from './queue/SpeechQueue.js';
import { InMemorySpeechCache } from './cache/SpeechCache.js';
import { EmotionVoiceMapper } from './emotion/EmotionVoiceMapper.js';
export class SpeechDirector {
    registry = new ProviderRegistry();
    router;
    queue = new SpeechQueue();
    cache;
    activeSession = null;
    requestCounter = 0;
    isProcessing = false;
    /**
     * Callback fired whenever a speech request is successfully synthesized.
     */
    onSpeechOutputReady;
    constructor(config = {}) {
        this.cache = config.cache ?? new InMemorySpeechCache();
        this.router = new VoiceRouter(this.registry, {
            cache: this.cache,
            defaultOutputFormat: config.defaultOutputFormat,
        });
    }
    /**
     * Start a new streaming voice session, locking in the best provider.
     */
    async startSession(streamId, language, voiceId, options) {
        if (this.activeSession) {
            this.activeSession.close();
        }
        this.activeSession = await this.router.createSession(streamId, language, voiceId, options);
        return this.activeSession;
    }
    /**
     * End the current streaming session.
     */
    endSession() {
        if (this.activeSession) {
            this.activeSession.close();
            this.activeSession = null;
        }
    }
    /**
     * Enqueue a request for speech synthesis.
     * Uses the queue for priority management and ordered playback.
     */
    speak(text, priority, emotion = 'Neutral') {
        if (!this.activeSession) {
            throw new Error('No active voice session. Call startSession first.');
        }
        const emotionProfile = EmotionVoiceMapper.getProfile(emotion);
        const request = {
            id: `req-${++this.requestCounter}`,
            text,
            priority,
            emotionProfile,
        };
        this.queue.enqueue(request);
        // Fire and forget processing loop
        this.processQueue().catch(console.error);
        return request.id;
    }
    /**
     * Interrupt the queue with a specific priority.
     * Clears lower-priority requests.
     */
    interrupt(priority) {
        this.queue.interrupt(priority);
        if (this.activeSession) {
            const provider = this.activeSession.provider;
            if (provider && typeof provider.stop === 'function') {
                provider.stop().catch(console.error);
            }
        }
    }
    /**
     * Internal processing loop to synthesize requests sequentially.
     */
    async processQueue() {
        if (this.isProcessing || !this.activeSession)
            return;
        this.isProcessing = true;
        try {
            while (true) {
                const nextRequest = this.queue.getNext();
                if (!nextRequest)
                    break;
                // Ensure session is still active
                if (!this.activeSession)
                    break;
                // Ensure emotion matches request
                this.activeSession.updateEmotion(nextRequest.emotionProfile);
                // Synthesize
                const output = await this.activeSession.speak(nextRequest.text);
                // Dispatch callback
                if (this.onSpeechOutputReady) {
                    this.onSpeechOutputReady(output, nextRequest);
                }
            }
        }
        finally {
            this.isProcessing = false;
        }
    }
    /**
     * Get current diagnostic metrics.
     */
    getMetrics() {
        if (!this.activeSession)
            return null;
        return this.activeSession.getMetrics(this.queue.getMetrics());
    }
}
