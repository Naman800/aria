import { FrameClock } from './clock/FrameClock';
import { DiagnosticsTracker } from './diagnostics/DiagnosticsTracker';
import { CapabilityScanner } from './capability/CapabilityScanner';
import { ParameterRegistry } from './registry/ParameterRegistry';
import { ControllerRegistry } from './registry/ControllerRegistry';
import { ExpressionStack } from './layers/ExpressionStack';
import { ParameterMixer } from './core/ParameterMixer';
import { OverrideManager } from './core/OverrideManager';
import { CubismBridge } from './bridge/CubismBridge';
import { PhysicsBridge } from './bridge/PhysicsBridge';
import { AnimationTimeline } from './timeline/AnimationTimeline';
// Procedural Controllers
import { BlinkController } from './controllers/BlinkController';
import { BreathingController } from './controllers/BreathingController';
import { HeadBobController } from './controllers/HeadBobController';
import { EyeFocusController } from './controllers/EyeFocusController';
export class RuntimeCoordinator {
    clock = new FrameClock();
    diagnostics = new DiagnosticsTracker();
    capabilityScanner = new CapabilityScanner();
    parameterRegistry = new ParameterRegistry();
    controllerRegistry = new ControllerRegistry();
    expressionStack = new ExpressionStack();
    timeline = new AnimationTimeline();
    mixer;
    overrideManager = new OverrideManager();
    cubismBridge = new CubismBridge();
    physicsBridge = new PhysicsBridge();
    async boot(modelDir, modelId) {
        // 1. Scan Capabilities
        const manifest = await this.capabilityScanner.scan(modelDir, modelId);
        this.parameterRegistry.build(manifest.parameters);
        // 2. Initialize Core Math
        this.mixer = new ParameterMixer(this.parameterRegistry);
        // 3. Register Controllers
        this.controllerRegistry.register(new BlinkController(this.parameterRegistry));
        this.controllerRegistry.register(new BreathingController(this.parameterRegistry));
        this.controllerRegistry.register(new HeadBobController(this.parameterRegistry));
        this.controllerRegistry.register(new EyeFocusController(this.parameterRegistry));
        // 4. Start Clock
        this.clock.start();
    }
    tick() {
        this.diagnostics.beginFrame();
        const state = this.clock.tick();
        this.mixer.reset();
        // 1. Timeline
        this.timeline.tick(state, this.mixer);
        // 2. Expression Stack
        this.expressionStack.tick(state);
        // (Mock: expressions would push targets to mixer here)
        // 3. Controllers
        this.controllerRegistry.tickAll(state, this.mixer);
        // 4. Resolve Overrides (Skipped implementation in mock)
        // 5. Write to Cubism
        this.cubismBridge.writeParameters(this.mixer, this.parameterRegistry);
        this.cubismBridge.update(state);
        // 6. Physics
        const pStart = performance.now();
        this.physicsBridge.evaluate(state);
        this.diagnostics.setPhysicsTime(performance.now() - pStart);
        this.diagnostics.setControllerCount(this.controllerRegistry.getCount());
        this.diagnostics.endFrame(state.averageFPS);
    }
    getParameterValues() {
        const values = {};
        if (!this.parameterRegistry || !this.mixer)
            return values;
        const registryParams = this.parameterRegistry.getAll();
        const finalValues = this.mixer.getFinalValues();
        for (const p of registryParams) {
            values[p.id] = finalValues[p.index] ?? p.defaultValue;
        }
        return values;
    }
}
