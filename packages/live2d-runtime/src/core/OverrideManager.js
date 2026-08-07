/**
 * A simpler interface for overriding targets before they reach the mixer.
 */
export class OverrideManager {
    filterConflicts(targets) {
        // Group by index
        const bestTargets = new Map();
        for (const t of targets) {
            const existing = bestTargets.get(t.index);
            if (!existing || t.priority >= existing.priority) {
                bestTargets.set(t.index, t);
            }
        }
        return Array.from(bestTargets.values());
    }
}
