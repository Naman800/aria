export class ExpressionStack {
    active = [];
    push(id, fadeMs = 300) {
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
    remove(id, fadeMs = 300) {
        const existing = this.active.find(e => e.id === id);
        if (existing) {
            existing.targetWeight = 0.0;
            existing.fadeMs = fadeMs;
        }
    }
    tick(clock) {
        const dt = clock.deltaTime;
        for (let i = this.active.length - 1; i >= 0; i--) {
            const exp = this.active[i];
            const diff = exp.targetWeight - exp.weight;
            if (Math.abs(diff) < 0.01) {
                exp.weight = exp.targetWeight;
                if (exp.weight === 0) {
                    this.active.splice(i, 1);
                }
            }
            else {
                const step = (1.0 / exp.fadeMs) * dt;
                exp.weight += Math.sign(diff) * Math.min(Math.abs(diff), step);
            }
        }
    }
    getActiveWeights() {
        const map = new Map();
        for (const exp of this.active) {
            map.set(exp.id, exp.weight);
        }
        return map;
    }
}
