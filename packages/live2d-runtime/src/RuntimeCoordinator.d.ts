export declare class RuntimeCoordinator {
    private clock;
    private diagnostics;
    private capabilityScanner;
    private parameterRegistry;
    private controllerRegistry;
    private expressionStack;
    private timeline;
    private mixer;
    private overrideManager;
    private cubismBridge;
    private physicsBridge;
    boot(modelDir: string, modelId: string): Promise<void>;
    tick(): void;
    getParameterValues(): Record<string, number>;
}
