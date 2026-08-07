import { ParameterRegistry } from '../registry/ParameterRegistry';
import { AnimationPriority } from '@aria/contracts';
export interface ParameterTarget {
    index: number;
    value: number;
    priority: AnimationPriority;
    blendMode?: 'Add' | 'Multiply' | 'Override';
}
export declare class ParameterMixer {
    private registry;
    private values;
    private priorities;
    constructor(registry: ParameterRegistry);
    reset(): void;
    applyTarget(target: ParameterTarget): void;
    applyTargets(targets: ParameterTarget[]): void;
    getFinalValues(): Float32Array;
}
