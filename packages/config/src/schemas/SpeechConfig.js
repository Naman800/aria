/**
 * Concrete schema for SpeechConfig.
 * Implements: Sprint 16 — Speech Config Schema.
 */
export const speechConfigSchema = {
    name: 'SpeechConfig',
    defaults: {
        provider: 'kokoro',
        host: 'localhost',
        port: 5002,
        voice: {
            id: 'af_sarah',
            speed: 1.0,
            language: 'en-us',
            sampleRate: 24000,
        },
    },
    validate(raw) {
        const issues = [];
        if (typeof raw !== 'object' || raw === null) {
            return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
        }
        const r = raw;
        if (r.provider !== undefined && (typeof r.provider !== 'string' || r.provider.trim() === '')) {
            issues.push({ path: 'provider', message: 'provider must be a non-empty string', severity: 'error' });
        }
        if (r.host !== undefined && (typeof r.host !== 'string' || r.host.trim() === '')) {
            issues.push({ path: 'host', message: 'host must be a non-empty string', severity: 'error' });
        }
        if (r.port !== undefined) {
            const port = Number(r.port);
            if (!Number.isInteger(port) || port < 1 || port > 65535) {
                issues.push({ path: 'port', message: 'port must be an integer between 1 and 65535', severity: 'error' });
            }
        }
        if (r.voice !== undefined) {
            if (typeof r.voice !== 'object' || r.voice === null) {
                issues.push({ path: 'voice', message: 'voice must be an object', severity: 'error' });
            }
            else {
                const v = r.voice;
                if (v.id !== undefined && (typeof v.id !== 'string' || v.id.trim() === '')) {
                    issues.push({ path: 'voice.id', message: 'voice.id must be a non-empty string', severity: 'error' });
                }
                if (v.speed !== undefined) {
                    const speed = Number(v.speed);
                    if (isNaN(speed) || speed <= 0) {
                        issues.push({ path: 'voice.speed', message: 'voice.speed must be a positive number', severity: 'error' });
                    }
                }
                if (v.language !== undefined && (typeof v.language !== 'string' || v.language.trim() === '')) {
                    issues.push({ path: 'voice.language', message: 'voice.language must be a non-empty string', severity: 'error' });
                }
                if (v.sampleRate !== undefined) {
                    const rate = Number(v.sampleRate);
                    if (!Number.isInteger(rate) || rate <= 0) {
                        issues.push({ path: 'voice.sampleRate', message: 'voice.sampleRate must be a positive integer', severity: 'error' });
                    }
                }
            }
        }
        return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
    },
    applyDefaults(partial) {
        const defaultVoice = this.defaults.voice;
        const voicePartial = (partial.voice ?? {});
        return {
            provider: partial.provider ?? this.defaults.provider,
            host: partial.host ?? this.defaults.host,
            port: partial.port ?? this.defaults.port,
            voice: {
                id: voicePartial.id ?? defaultVoice.id,
                speed: voicePartial.speed ?? defaultVoice.speed,
                language: voicePartial.language ?? defaultVoice.language,
                sampleRate: voicePartial.sampleRate ?? defaultVoice.sampleRate,
            },
        };
    },
};
