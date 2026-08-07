import { describe, it, expect, beforeEach } from 'vitest';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';
import { AnimationPriority } from '@aria/contracts';

describe('ParameterMixer', () => {
    let registry: ParameterRegistry;
    let mixer: ParameterMixer;

    beforeEach(() => {
        registry = new ParameterRegistry();
        registry.build([
            { id: 'ParamAngleX', defaultValue: 0, minimumValue: -30, maximumValue: 30, blendMode: 'Add', ownershipCategory: 0 },
            { id: 'ParamMouthOpenY', defaultValue: 0, minimumValue: 0, maximumValue: 1, blendMode: 'Override', ownershipCategory: 0 }
        ]);
        mixer = new ParameterMixer(registry);
        mixer.reset();
    });

    it('should add parameters correctly', () => {
        const index = registry.getIndex('ParamAngleX')!;
        mixer.applyTarget({ index, value: 5, priority: AnimationPriority.IDLE });
        mixer.applyTarget({ index, value: 10, priority: AnimationPriority.IDLE });
        
        const values = mixer.getFinalValues();
        expect(values[index]).toBe(15);
    });

    it('should override lower priority targets', () => {
        const index = registry.getIndex('ParamMouthOpenY')!;
        // Low priority writes 0.5
        mixer.applyTarget({ index, value: 0.5, priority: AnimationPriority.IDLE });
        // High priority writes 1.0
        mixer.applyTarget({ index, value: 1.0, priority: AnimationPriority.SPEECH });
        // Another low priority tries to write 0.2, should be ignored
        mixer.applyTarget({ index, value: 0.2, priority: AnimationPriority.IDLE });
        
        const values = mixer.getFinalValues();
        expect(values[index]).toBe(1.0);
    });

    it('should clamp to min and max values', () => {
        const index = registry.getIndex('ParamAngleX')!;
        mixer.applyTarget({ index, value: 50, priority: AnimationPriority.IDLE });
        const values = mixer.getFinalValues();
        expect(values[index]).toBe(30); // Max is 30
    });
});
