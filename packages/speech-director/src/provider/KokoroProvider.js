export class KokoroProvider {
    id = 'kokoro';
    name = 'Kokoro ONNX';
    type = 'local';
    supportedLanguages = ['en'];
    serverUrl;
    constructor(serverUrl = 'http://localhost:5002') {
        this.serverUrl = serverUrl;
    }
    async checkHealth() {
        const startTime = Date.now();
        try {
            const res = await fetch(`${this.serverUrl}/health`);
            if (!res.ok) {
                return { available: false, latency: Date.now() - startTime, healthScore: 0, failureCount: 1 };
            }
            const data = (await res.json());
            const available = data.status === 'healthy';
            return {
                available,
                latency: Date.now() - startTime,
                healthScore: available ? 1 : 0,
                failureCount: available ? 0 : 1
            };
        }
        catch (e) {
            return {
                available: false,
                latency: Date.now() - startTime,
                healthScore: 0,
                failureCount: 1,
                lastFailureTime: Date.now()
            };
        }
    }
    async synthesize(text, profile, voiceId) {
        const res = await fetch(`${this.serverUrl}/speak`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text,
                voice: voiceId,
                speed: profile.speed,
                pitch: profile.pitch,
                volume: profile.volume,
                pauseLength: profile.pauseLength
            })
        });
        if (!res.ok) {
            throw new Error(`Kokoro synthesis failed: ${res.statusText}`);
        }
        const arrayBuffer = await res.arrayBuffer();
        // Parse WAV Header to dynamically determine sampleRate, channels, and duration
        // Standard RIFF/WAVE header fields:
        // Offset 22: NumChannels (2 bytes)
        // Offset 24: SampleRate (4 bytes)
        // Offset 34: BitsPerSample (2 bytes)
        // Offset 40: Subchunk2Size (data size, 4 bytes)
        const view = new DataView(arrayBuffer);
        let channels = 1;
        let sampleRate = 24000;
        let bitsPerSample = 16;
        let dataSize = arrayBuffer.byteLength - 44; // default payload estimate
        try {
            channels = view.getUint16(22, true);
            sampleRate = view.getUint32(24, true);
            bitsPerSample = view.getUint16(34, true);
            dataSize = view.getUint32(40, true);
        }
        catch (e) {
            // Gracefully fall back to defaults if WAV header is missing or distorted
        }
        const byteRate = sampleRate * channels * (bitsPerSample / 8);
        const durationMs = byteRate > 0 ? (dataSize / byteRate) * 1000 : 0;
        return {
            rawAudio: arrayBuffer,
            format: 'wav',
            sampleRate,
            channels,
            durationMs,
            providerMetadata: {
                voiceId
            }
        };
    }
    async stop() {
        try {
            await fetch(`${this.serverUrl}/stop`, { method: 'POST' });
        }
        catch (e) {
            // Gracefully swallow network errors during stop signals
        }
    }
}
