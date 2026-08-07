import { IPerceptionManager, IVisualWorldModel, IVisualAttentionEngine } from '../interfaces';
export declare class CrossModalFusion {
    fuseContexts(visionContext: any, browserContext: any, audioContext: any): any;
}
export declare class PerceptionManager implements IPerceptionManager {
    worldModel: IVisualWorldModel;
    attention: IVisualAttentionEngine;
    fusion: CrossModalFusion;
    constructor(worldModel: IVisualWorldModel, attention: IVisualAttentionEngine);
    startPerception(): Promise<void>;
    stopPerception(): Promise<void>;
}
