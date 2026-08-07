import { ParameterManifest } from '../capability/CapabilityScanner';

export interface CachedParameter extends ParameterManifest {
    index: number;
}

export class ParameterRegistry {
    private parameters: CachedParameter[] = [];
    private idToIndexMap: Map<string, number> = new Map();

    public build(manifestParameters: ParameterManifest[]): void {
        this.parameters = manifestParameters.map((p, index) => ({
            ...p,
            index // In reality, this index maps to CubismModel's internal float array
        }));

        this.parameters.forEach(p => {
            this.idToIndexMap.set(p.id, p.index);
        });
    }

    public getParameterByIndex(index: number): CachedParameter | undefined {
        return this.parameters[index];
    }

    public getIndex(id: string): number | undefined {
        return this.idToIndexMap.get(id);
    }

    public getAll(): CachedParameter[] {
        return this.parameters;
    }
}
