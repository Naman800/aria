import { FrameClockState } from '@aria/contracts';
import { ParameterTarget } from '../core/ParameterMixer';

export interface ActiveExpression {
    id: string;
    weight: number;
    targetWeight: number;
    fadeMs: number;
}

export class ExpressionStack {
    private active: ActiveExpression[] = [];

    public push(id: string, fadeMs: number = 300): void {
        // Check if exists
        const existing = this.active.find(e => e.id === id);
        if (existing) {
            existing.targetWeight = 1.0;
            existing.fadeMs = fadeMs;
            return;
        }

        this.active.push({
            id,
            weight: 0,
            targetWeight: 1.0,
            fadeMs
        });
    }

    public remove(id: string, fadeMs: number = 300): void {
        const existing = this.active.find(e => e.id === id);
        if (existing) {
            existing.targetWeight = 0.0;
            existing.fadeMs = fadeMs;
        }
    }

    public tick(clock: FrameClockState): void {
        const dt = clock.deltaTime;
        
        for (let i = this.active.length - 1; i >= 0; i--) {
            const exp = this.active[i];
            const diff = exp.targetWeight - exp.weight;
            
            if (Math.abs(diff) < 0.01) {
                exp.weight = exp.targetWeight;
                if (exp.weight === 0) {
                    this.active.splice(i, 1);
                }
            } else {
                const step = (1.0 / exp.fadeMs) * dt;
                exp.weight += Math.sign(diff) * Math.min(Math.abs(diff), step);
            }
        }
    }

    public getActiveWeights(): Map<string, number> {
        const map = new Map<string, number>();
        for (const exp of this.active) {
            map.set(exp.id, exp.weight);
        }
        return map;
    }
}
