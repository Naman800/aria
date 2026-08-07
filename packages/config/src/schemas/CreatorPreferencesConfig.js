/** Concrete schema for CreatorPreferencesConfig. Implements Repository_Architecture.md §9. */
export const creatorPreferencesConfigSchema = {
    name: 'CreatorPreferencesConfig',
    defaults: {
        timezone: 'UTC',
        language: 'en',
        defaultStreamDurationMinutes: 180,
    },
    validate(raw) {
        const issues = [];
        if (typeof raw !== 'object' || raw === null) {
            return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
        }
        const r = raw;
        if (r.timezone !== undefined && (typeof r.timezone !== 'string' || r.timezone.trim() === '')) {
            issues.push({ path: 'timezone', message: 'timezone must be a non-empty string (IANA format)', severity: 'error' });
        }
        if (r.language !== undefined && (typeof r.language !== 'string' || r.language.trim() === '')) {
            issues.push({ path: 'language', message: 'language must be a non-empty string (ISO 639-1 code)', severity: 'error' });
        }
        if (r.defaultStreamDurationMinutes !== undefined) {
            const d = Number(r.defaultStreamDurationMinutes);
            if (!Number.isFinite(d) || d <= 0) {
                issues.push({ path: 'defaultStreamDurationMinutes', message: 'defaultStreamDurationMinutes must be a positive number', severity: 'error' });
            }
        }
        return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
    },
    applyDefaults(partial) {
        return {
            timezone: partial.timezone ?? this.defaults.timezone,
            language: partial.language ?? this.defaults.language,
            defaultStreamDurationMinutes: partial.defaultStreamDurationMinutes ?? this.defaults.defaultStreamDurationMinutes,
        };
    },
};
