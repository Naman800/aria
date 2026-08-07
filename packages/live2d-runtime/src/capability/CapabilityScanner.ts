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

export class CapabilityScanner {
    // In a real implementation, this would parse .cdi3.json and .exp3.json files.
    // For now, we mock the generation of a rich manifest.
    public async scan(modelDir: string, modelId: string): Promise<CapabilityManifest> {
        return {
            modelId,
            parameters: [
                { id: 'ParamAngleX', defaultValue: 0, minimumValue: -30, maximumValue: 30, blendMode: 'Add', ownershipCategory: 10 },
                { id: 'ParamMouthOpenY', defaultValue: 0, minimumValue: 0, maximumValue: 1, blendMode: 'Override', ownershipCategory: 40 },
                { id: 'ParamEyeOpenL', defaultValue: 1, minimumValue: 0, maximumValue: 1, blendMode: 'Override', ownershipCategory: 10 }
            ],
            expressions: [
                { id: 'Smile', file: 'Smile.exp3.json', fadeInTime: 300, fadeOutTime: 300 }
            ]
        };
    }
}
