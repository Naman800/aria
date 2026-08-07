export class BaseStreamingProvider {
    health = {
        connectionState: 'DISCONNECTED',
        latencyMs: 0,
        heartbeatAge: 0,
        reconnectAttempts: 0,
        apiErrorCount: 0,
        lastSuccessfulHeartbeat: 0,
        uptime: 0,
        healthScore: 100
    };
    eventHandlers = [];
    healthHandlers = [];
    onEvent(handler) {
        this.eventHandlers.push(handler);
    }
    onHealthChange(handler) {
        this.healthHandlers.push(handler);
    }
    emitEvent(event) {
        for (const handler of this.eventHandlers) {
            handler(event);
        }
    }
    updateHealth(partialHealth) {
        this.health = { ...this.health, ...partialHealth };
        // Calculate health score (basic implementation)
        let score = 100;
        if (this.health.connectionState !== 'CONNECTED')
            score -= 50;
        if (this.health.apiErrorCount > 0)
            score -= (this.health.apiErrorCount * 5);
        if (this.health.latencyMs > 500)
            score -= 10;
        if (this.health.latencyMs > 2000)
            score -= 20;
        this.health.healthScore = Math.max(0, Math.min(100, score));
        for (const handler of this.healthHandlers) {
            handler(this.health);
        }
    }
}
