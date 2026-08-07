import { createHash } from 'crypto';
export class InMemorySpeechCache {
    cache = new Map();
    // Hard limit to prevent memory leaks in long streams
    MAX_CACHE_ENTRIES = 1000;
    async get(params) {
        const key = this.generateKey(params);
        return this.cache.get(key) || null;
    }
    async set(params, output) {
        if (this.cache.size >= this.MAX_CACHE_ENTRIES) {
            // Very simple eviction: clear the oldest (relies on Map insertion order)
            const firstKey = this.cache.keys().next().value;
            if (firstKey) {
                this.cache.delete(firstKey);
            }
        }
        const key = this.generateKey(params);
        this.cache.set(key, output);
    }
    async clear() {
        this.cache.clear();
    }
    /**
     * Generates a deterministic, collision-resistant string key.
     */
    generateKey(params) {
        const normalizedText = params.text.trim().toLowerCase();
        // Hash the emotion profile to keep the key compact but unique
        const emotionString = JSON.stringify({
            e: params.emotionProfile.emotion,
            s: params.emotionProfile.speed,
            p: params.emotionProfile.pitch,
            v: params.emotionProfile.volume,
            pl: params.emotionProfile.pauseLength,
            em: params.emotionProfile.emphasis,
            b: params.emotionProfile.breathiness,
        });
        const emotionHash = createHash('sha256').update(emotionString).digest('hex').substring(0, 8);
        return `${params.providerId}:${params.voiceId}:${params.language}:${params.audioFormat}:${emotionHash}:${normalizedText}`;
    }
}
