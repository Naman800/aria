export class OllamaProvider {
    providerName = 'ollama';
    providerType = 'local';
    isLocalEndpointLive = true;
    baseUrl;
    initialize(_keySafe, config) {
        // Local Ollama does not require keys safe credentials
        this.baseUrl = config?.baseUrl;
    }
    isAvailable() {
        return this.isLocalEndpointLive;
    }
    setLocalAvailable(live) {
        this.isLocalEndpointLive = live;
    }
    getModels() {
        return ['qwen-3.5-local'];
    }
    supports(capability) {
        return capability === 'chat' || capability === 'code';
    }
    async chat(request) {
        if (!this.isLocalEndpointLive) {
            return { response: this.createEmptyResponse('error'), error: 'Local Ollama endpoint offline.' };
        }
        const startTime = performance.now();
        const elapsed = performance.now() - startTime;
        const text = `Local Ollama response for stageName: ${request.context.characterIdentity.stageName}`;
        return {
            response: Object.freeze({
                text,
                usage: Object.freeze({ promptTokens: 45, completionTokens: 12, totalTokens: 57 }),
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
        if (!this.isLocalEndpointLive)
            throw new Error('Local Ollama endpoint offline for stream.');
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
        if (!this.isLocalEndpointLive) {
            return { status: 'unhealthy', message: `Local Ollama endpoint ${this.baseUrl ?? 'port 11434'} unreachable.` };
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
