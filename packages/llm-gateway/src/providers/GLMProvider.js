export class GLMProvider {
    providerName = 'glm';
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
        return ['glm-4'];
    }
    supports(capability) {
        return capability === 'chat';
    }
    async chat(request) {
        const key = this.keySafe?.getKey(this.providerName);
        if (!key) {
            return { response: this.createEmptyResponse('error'), error: 'Missing GLM API key.' };
        }
        const startTime = performance.now();
        const elapsed = performance.now() - startTime;
        const text = `GLM response for strategy: ${request.context.conversationDecision.plan.strategy}`;
        return {
            response: Object.freeze({
                text,
                usage: Object.freeze({ promptTokens: 65, completionTokens: 22, totalTokens: 87 }),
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
            throw new Error('Missing GLM API key for stream.');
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
            return { status: 'unhealthy', message: 'GLM credentials missing.' };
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
