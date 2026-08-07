import { describe, it, expect } from 'vitest';
import { OverrideManager } from '../core/OverrideManager';
import { AnimationPriority } from '@aria/contracts';
import { ParameterTarget } from '../core/ParameterMixer';

describe('OverrideManager', () => {
    it('should filter lower priority conflicts', () => {
        const manager = new OverrideManager();
        
        const targets: ParameterTarget[] = [
            { index: 1, value: 0.5, priority: AnimationPriority.IDLE },
            { index: 1, value: 1.0, priority: AnimationPriority.SPEECH },
            { index: 2, value: 0.8, priority: AnimationPriority.IDLE }
        ];

        const filtered = manager.filterConflicts(targets);
        
        expect(filtered.length).toBe(2);
        const t1 = filtered.find(t => t.index === 1);
        expect(t1?.priority).toBe(AnimationPriority.SPEECH);
        expect(t1?.value).toBe(1.0);
    });
});
