export class ParameterRegistry {
    parameters = [];
    idToIndexMap = new Map();
    build(manifestParameters) {
        this.parameters = manifestParameters.map((p, index) => ({
            ...p,
            index // In reality, this index maps to CubismModel's internal float array
        }));
        this.parameters.forEach(p => {
            this.idToIndexMap.set(p.id, p.index);
        });
    }
    getParameterByIndex(index) {
        return this.parameters[index];
    }
    getIndex(id) {
        return this.idToIndexMap.get(id);
    }
    getAll() {
        return this.parameters;
    }
}
