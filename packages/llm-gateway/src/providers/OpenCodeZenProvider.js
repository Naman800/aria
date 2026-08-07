export class OpenCodeZenProvider {
    providerName = 'opencodezen';
    providerType = 'cloud';
    keySafe;
    baseUrl;
    initialize(keySafe, config) {
        this.keySafe = keySafe;
        this.baseUrl = config?.baseUrl;
    }
    isAvailable() {
        return this.keySafe?.getKey(this.providerName) !== undefined;
    }
    getModels() {
        return ['opencode-zen-base'];
    }
    supports(capability) {
        return capability === 'chat' || capability === 'code';
    }
    async chat(request) {
        const key = this.keySafe?.getKey(this.providerName);
        if (!key) {
            return { response: this.createEmptyResponse('error'), error: 'Missing OpenCodeZen API key.' };
        }
        const startTime = performance.now();
        const elapsed = performance.now() - startTime;
        const text = `OpenCodeZen response for active thread: ${request.context.conversationDecision.selectedStrategy}`;
        return {
            response: Object.freeze({
                text,
                usage: Object.freeze({ promptTokens: 90, completionTokens: 40, totalTokens: 130 }),
                metadata: Object.freeze({
                    providerName: this.providerName,
                    modelName: request.modelConfig.modelName,
                    latencyMs: elapsed,
                    finishReason: 'stop',
                }),
                warnings: Object.freeze([]),
            }),
        };
    }
    async stream(request) {
        const key = this.keySafe?.getKey(this.providerName);
        if (!key)
            throw new Error('Missing OpenCodeZen API key for stream.');
        const result = await this.chat(request);
        return {
            [Symbol.asyncIterator]() {
                let done = false;
                return {
                    async next() {
                        if (done)
                            return { done: true, value: undefined };
                        done = true;
                        return { done: false, value: result };
                    },
                };
            },
        };
    }
    async healthCheck() {
        if (!this.isAvailable()) {
            return { status: 'unhealthy', message: 'OpenCodeZen credentials missing.' };
        }
        return { status: 'healthy' };
    }
    createEmptyResponse(reason) {
        return Object.freeze({
            text: '',
            usage: Object.freeze({ promptTokens: 0, completionTokens: 0, totalTokens: 0 }),
            metadata: Object.freeze({
                providerName: this.providerName,
                modelName: 'unknown',
                latencyMs: 0,
                finishReason: reason,
            }),
            warnings: Object.freeze([]),
        });
    }
}
