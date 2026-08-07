import { ReflectionSession } from './ReflectionSession.js';
import { DEFAULT_SAFEGUARDS } from './config/SafeguardsConfig.js';
export class ReflectionEngine {
    memorySystem;
    safeguards;
    sessionCounter = 0;
    constructor(options = {}) {
        this.memorySystem = options.memorySystem;
        this.safeguards = options.safeguards ?? DEFAULT_SAFEGUARDS;
    }
    /**
     * Create and execute a reflection session.
     *
     * @param conversationLogs - Array of conversation log entries to analyze
     * @param engagementMetrics - Optional engagement metrics for richer analysis
     * @returns Immutable ReflectionResult containing report, experiences, and proposals
     */
    async reflect(conversationLogs, engagementMetrics) {
        const sessionId = `session-${++this.sessionCounter}-${Date.now()}`;
        const sessionOptions = {
            sessionId,
            conversationLogs,
            engagementMetrics,
            timestamp: Date.now(),
        };
        const session = new ReflectionSession(sessionOptions, {
            memorySystem: this.memorySystem,
            safeguards: this.safeguards,
        });
        return session.run();
    }
    /**
     * Create a ReflectionSession with custom options for advanced usage.
     */
    createSession(options) {
        return new ReflectionSession(options, {
            memorySystem: this.memorySystem,
            safeguards: this.safeguards,
        });
    }
}
