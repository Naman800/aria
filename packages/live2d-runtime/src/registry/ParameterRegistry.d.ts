import { ParameterManifest } from '../capability/CapabilityScanner';
export interface CachedParameter extends ParameterManifest {
    index: number;
}
export declare class ParameterRegistry {
    private parameters;
    private idToIndexMap;
    build(manifestParameters: ParameterManifest[]): void;
    getParameterByIndex(index: number): CachedParameter | undefined;
    getIndex(id: string): number | undefined;
    getAll(): CachedParameter[];
}
