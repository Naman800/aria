export interface RuntimeEventMap {
    'runtime:started': undefined;
    'runtime:stopped': undefined;
    'model:loaded': {
        modelId: string;
    };
    'model:unloaded': {
        modelId: string;
    };
    'expression:started': {
        expressionId: string;
    };
    'expression:finished': {
        expressionId: string;
    };
    'motion:started': {
        motionId: string;
    };
    'motion:finished': {
        motionId: string;
    };
    'timeline:started': undefined;
    'timeline:finished': undefined;
    'physics:updated': {
        deltaTime: number;
    };
    'override:applied': {
        targetParameter: string;
        winningPriority: number;
    };
    'controller:registered': {
        controllerId: string;
    };
    'controller:removed': {
        controllerId: string;
    };
}
