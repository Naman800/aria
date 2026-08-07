import { ParameterTarget } from './ParameterMixer';

/**
 * A simpler interface for overriding targets before they reach the mixer.
 */
export class OverrideManager {
    public filterConflicts(targets: ParameterTarget[]): ParameterTarget[] {
        // Group by index
        const bestTargets = new Map<number, ParameterTarget>();

        for (const t of targets) {
            const existing = bestTargets.get(t.index);
            if (!existing || t.priority >= existing.priority) {
                bestTargets.set(t.index, t);
            }
        }

        return Array.from(bestTargets.values());
    }
}
