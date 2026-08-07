import { ParameterRegistry, CachedParameter } from '../registry/ParameterRegistry';
import { AnimationPriority } from '@aria/contracts';

export interface ParameterTarget {
    index: number;
    value: number;
    priority: AnimationPriority;
    blendMode?: 'Add' | 'Multiply' | 'Override';
}

export class ParameterMixer {
    private registry: ParameterRegistry;
    // Buffer for the final calculated floats
    private values: Float32Array;
    // To track which priority wrote the current override value
    private priorities: Int8Array;

    constructor(registry: ParameterRegistry) {
        this.registry = registry;
        const count = registry.getAll().length;
        this.values = new Float32Array(count);
        this.priorities = new Int8Array(count);
    }

    public reset(): void {
        const all = this.registry.getAll();
        for (let i = 0; i < all.length; i++) {
            this.values[all[i].index] = all[i].defaultValue;
            this.priorities[all[i].index] = AnimationPriority.BACKGROUND;
        }
    }

    public applyTarget(target: ParameterTarget): void {
        const p = this.registry.getParameterByIndex(target.index);
        if (!p) return;

        const mode = target.blendMode || p.blendMode;

        if (mode === 'Override') {
            // Only override if priority is >= current priority
            if (target.priority >= this.priorities[target.index]) {
                this.values[target.index] = target.value;
                this.priorities[target.index] = target.priority;
            }
        } else if (mode === 'Add') {
            this.values[target.index] += target.value;
        } else if (mode === 'Multiply') {
            this.values[target.index] *= target.value;
        }
    }

    public applyTargets(targets: ParameterTarget[]): void {
        for (let i = 0; i < targets.length; i++) {
            this.applyTarget(targets[i]);
        }
    }

    public getFinalValues(): Float32Array {
        // Clamp values to min/max
        const all = this.registry.getAll();
        for (let i = 0; i < all.length; i++) {
            const val = this.values[all[i].index];
            this.values[all[i].index] = Math.max(all[i].minimumValue, Math.min(all[i].maximumValue, val));
        }
        return this.values;
    }
}
