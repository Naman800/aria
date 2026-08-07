export class CubismBridge {
    // In a real implementation, this holds the CubismModel reference
    // and calls _model.setParameterValueByIndex()
    writeParameters(mixer, registry) {
        const values = mixer.getFinalValues();
        const params = registry.getAll();
        for (let i = 0; i < params.length; i++) {
            const index = params[i].index;
            const val = values[index];
            // Mock: _model.setParameterValueByIndex(index, val);
        }
    }
    update(clock) {
        // Mock: _model.update();
    }
}
