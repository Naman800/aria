export class VisionTaskDispatcher {
    providers = new Map();
    registerProvider(name, provider) {
        this.providers.set(name, provider);
    }
    async dispatch(frame, taskType) {
        const provider = this.getProviderForTask(taskType);
        if (!provider)
            throw new Error(`No provider for ${taskType}`);
        return await provider.analyzeFrame(frame, [taskType]);
    }
    getProviderForTask(taskType) {
        // Basic routing logic
        if (taskType === 'ocr')
            return this.providers.get('local-ocr') || null;
        return this.providers.get('cloud-vlm') || null;
    }
}
