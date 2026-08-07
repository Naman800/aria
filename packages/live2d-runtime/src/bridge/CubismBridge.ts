import { FrameClockState } from '@aria/contracts';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';

export class CubismBridge {
    // In a real implementation, this holds the CubismModel reference
    // and calls _model.setParameterValueByIndex()

    public writeParameters(mixer: ParameterMixer, registry: ParameterRegistry): void {
        const values = mixer.getFinalValues();
        const params = registry.getAll();

        for (let i = 0; i < params.length; i++) {
            const index = params[i].index;
            const val = values[index];
            // Mock: _model.setParameterValueByIndex(index, val);
        }
    }

    public update(clock: FrameClockState): void {
        // Mock: _model.update();
    }
}
