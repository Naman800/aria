export type BlendMode = 'Add' | 'Multiply' | 'Override';
export interface ParameterManifest {
    id: string;
    defaultValue: number;
    minimumValue: number;
    maximumValue: number;
    blendMode: BlendMode;
    ownershipCategory: number;
}
export interface ExpressionManifest {
    id: string;
    file: string;
    fadeInTime: number;
    fadeOutTime: number;
}
export interface CapabilityManifest {
    modelId: string;
    parameters: ParameterManifest[];
    expressions: ExpressionManifest[];
}
export declare class CapabilityScanner {
    scan(modelDir: string, modelId: string): Promise<CapabilityManifest>;
}
