const VALID_NODE_ENVS = ['development', 'production', 'test'];
/** Concrete schema for EnvironmentConfig. Implements Repository_Architecture.md §9. */
export const environmentConfigSchema = {
    name: 'EnvironmentConfig',
    defaults: {
        nodeEnv: 'development',
        debugMode: false,
        useMockData: false,
    },
    validate(raw) {
        const issues = [];
        if (typeof raw !== 'object' || raw === null) {
            return { valid: false, issues: [{ path: '', message: 'Configuration must be a non-null object', severity: 'error' }] };
        }
        const r = raw;
        if (r.nodeEnv !== undefined && !VALID_NODE_ENVS.includes(r.nodeEnv)) {
            issues.push({
                path: 'nodeEnv',
                message: `nodeEnv must be one of: ${VALID_NODE_ENVS.join(', ')}`,
                severity: 'error',
            });
        }
        if (r.debugMode !== undefined && typeof r.debugMode !== 'boolean') {
            issues.push({ path: 'debugMode', message: 'debugMode must be a boolean', severity: 'error' });
        }
        if (r.useMockData !== undefined && typeof r.useMockData !== 'boolean') {
            issues.push({ path: 'useMockData', message: 'useMockData must be a boolean', severity: 'error' });
        }
        return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
    },
    applyDefaults(partial) {
        return {
            nodeEnv: partial.nodeEnv ?? this.defaults.nodeEnv,
            debugMode: partial.debugMode ?? this.defaults.debugMode,
            useMockData: partial.useMockData ?? this.defaults.useMockData,
        };
    },
};
