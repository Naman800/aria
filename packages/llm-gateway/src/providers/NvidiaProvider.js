export class NvidiaProvider {
    providerName = 'nvidia';
    providerType = 'cloud';
    keySafe;
    baseUrl;
    defaultBaseUrl = 'https://integrate.api.nvidia.com/v1';
    initialize(keySafe, config) {
        this.keySafe = keySafe;
        this.baseUrl = config?.baseUrl || this.defaultBaseUrl;
    }
    isAvailable() {
        return this.keySafe?.getKey(this.providerName) !== undefined;
    }
    getModels() {
        return ['glm-4-9b-chat'];
    }
    supports(capability) {
        return capability === 'chat';
    }
    async chat(request) {
        const key = this.keySafe?.getKey(this.providerName);
        if (!key) {
            return { response: this.createEmptyResponse('error'), error: 'Missing Nvidia API key.' };
        }
        const startTime = performance.now();
        const elapsed = performance.now() - startTime;
        const text = `Nvidia response for topic: ${request.context.characterState.streamContext.currentTopic}`;
        return {
            response: Object.freeze({
                text,
                usage: Object.freeze({ promptTokens: 70, completionTokens: 25, totalTokens: 95 }),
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
            throw new Error('Missing Nvidia API key for stream.');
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
            return { status: 'unhealthy', message: 'Nvidia credentials missing.' };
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
