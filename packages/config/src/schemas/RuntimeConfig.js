/** Concrete schema for RuntimeConfig. Implements Repository_Architecture.md §9. */
export const runtimeConfigSchema = {
    name: 'RuntimeConfig',
    defaults: {
        targetFps: 60,
        headless: false,
    },
    validate(raw) {
        const issues = [];
        if (typeof raw !== 'object' || raw === null) {
            return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
        }
        const r = raw;
        if (typeof r.modelPath !== 'string' || r.modelPath.trim() === '') {
            issues.push({ path: 'modelPath', message: 'modelPath is required and must be a non-empty string', severity: 'error' });
        }
        if (typeof r.voiceProfile !== 'string' || r.voiceProfile.trim() === '') {
            issues.push({ path: 'voiceProfile', message: 'voiceProfile is required and must be a non-empty string', severity: 'error' });
        }
        if (r.targetFps !== undefined) {
            const fps = Number(r.targetFps);
            if (!Number.isInteger(fps) || fps < 1 || fps > 240) {
                issues.push({ path: 'targetFps', message: 'targetFps must be an integer between 1 and 240', severity: 'error' });
            }
        }
        if (r.headless !== undefined && typeof r.headless !== 'boolean') {
            issues.push({ path: 'headless', message: 'headless must be a boolean', severity: 'error' });
        }
        if (r.avatar !== undefined) {
            if (typeof r.avatar !== 'object' || r.avatar === null) {
                issues.push({ path: 'avatar', message: 'avatar must be a non-null object', severity: 'error' });
            }
            else {
                const av = r.avatar;
                if (av.renderer !== 'live2d' && av.renderer !== 'pixi') {
                    issues.push({ path: 'avatar.renderer', message: 'avatar.renderer must be "live2d" or "pixi"', severity: 'error' });
                }
                if (av.character !== undefined && typeof av.character !== 'string') {
                    issues.push({ path: 'avatar.character', message: 'avatar.character must be a string', severity: 'error' });
                }
                if (av.outfit !== undefined && typeof av.outfit !== 'string') {
                    issues.push({ path: 'avatar.outfit', message: 'avatar.outfit must be a string', severity: 'error' });
                }
            }
        }
        return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
    },
    applyDefaults(partial) {
        return {
            modelPath: partial.modelPath ?? '',
            voiceProfile: partial.voiceProfile ?? '',
            targetFps: partial.targetFps ?? this.defaults.targetFps,
            headless: partial.headless ?? this.defaults.headless,
            avatar: partial.avatar ? {
                renderer: partial.avatar.renderer ?? 'live2d',
                character: partial.avatar.character ?? 'alexia',
                outfit: partial.avatar.outfit ?? 'default',
            } : {
                renderer: 'live2d',
                character: 'alexia',
                outfit: 'default',
            },
        };
    },
};
