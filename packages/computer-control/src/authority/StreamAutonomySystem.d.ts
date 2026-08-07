import { IStreamAutonomySystem, IAuthorityManager } from '../interfaces';
export declare class StreamAutonomySystem implements IStreamAutonomySystem {
    private authorityManager;
    private isRunning;
    constructor(authorityManager: IAuthorityManager);
    startAutonomy(): void;
    stopAutonomy(): void;
    private autonomyLoop;
}
