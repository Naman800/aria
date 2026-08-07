/** Concrete schema for ModelConfig. Implements Repository_Architecture.md §9. */
export const modelConfigSchema = {
    name: 'ModelConfig',
    defaults: {
        expressions: [],
        motions: [],
        blendshapeCapabilities: {},
    },
    validate(raw) {
        const issues = [];
        if (typeof raw !== 'object' || raw === null) {
            return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
        }
        const r = raw;
        if (typeof r.modelId !== 'string' || r.modelId.trim() === '') {
            issues.push({ path: 'modelId', message: 'modelId is required and must be a non-empty string', severity: 'error' });
        }
        if (typeof r.displayName !== 'string' || r.displayName.trim() === '') {
            issues.push({ path: 'displayName', message: 'displayName is required and must be a non-empty string', severity: 'error' });
        }
        if (r.expressions !== undefined) {
            if (!Array.isArray(r.expressions) || !r.expressions.every((e) => typeof e === 'string')) {
                issues.push({ path: 'expressions', message: 'expressions must be an array of strings', severity: 'error' });
            }
        }
        if (r.motions !== undefined) {
            if (!Array.isArray(r.motions) || !r.motions.every((m) => typeof m === 'string')) {
                issues.push({ path: 'motions', message: 'motions must be an array of strings', severity: 'error' });
            }
        }
        if (r.blendshapeCapabilities !== undefined) {
            if (typeof r.blendshapeCapabilities !== 'object' || r.blendshapeCapabilities === null || Array.isArray(r.blendshapeCapabilities)) {
                issues.push({ path: 'blendshapeCapabilities', message: 'blendshapeCapabilities must be a plain object', severity: 'error' });
            }
            else {
                const bsc = r.blendshapeCapabilities;
                for (const [key, val] of Object.entries(bsc)) {
                    if (typeof val !== 'boolean') {
                        issues.push({ path: `blendshapeCapabilities.${key}`, message: `blendshapeCapabilities.${key} must be a boolean`, severity: 'error' });
                    }
                }
            }
        }
        return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
    },
    applyDefaults(partial) {
        return {
            modelId: partial.modelId ?? '',
            displayName: partial.displayName ?? '',
            expressions: partial.expressions ?? this.defaults.expressions,
            motions: partial.motions ?? this.defaults.motions,
            blendshapeCapabilities: partial.blendshapeCapabilities ?? this.defaults.blendshapeCapabilities,
        };
    },
};
