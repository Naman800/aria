import { IEmergencyOverrideSystem, IAuthorityManager } from '../interfaces';
export declare class EmergencyOverrideSystem implements IEmergencyOverrideSystem {
    private kernelRef;
    private authorityManager;
    constructor(kernel: any, authorityManager: IAuthorityManager);
    monitorHardwareInterrupts(): void;
    triggerEmergencyStop(): void;
}
