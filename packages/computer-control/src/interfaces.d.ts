export interface IComputerControlKernel {
    executeAction(action: any): Promise<void>;
    emergencyStop(): void;
}
export interface IWorkspaceManager {
    resolvePath(logicalPath: string): string;
    launchApplication(appId: string): Promise<number>;
}
export interface IMouseController {
    move(x: number, y: number): Promise<void>;
    click(): Promise<void>;
}
export interface IKeyboardController {
    type(text: string): Promise<void>;
    shortcut(keys: string[]): Promise<void>;
}
export interface IPermissionEngine {
    validate(action: string, target: string): boolean;
}
export interface IEmergencyOverrideSystem {
    monitorHardwareInterrupts(): void;
    triggerEmergencyStop(): void;
}
export declare enum AuthorityState {
    CREATOR_ACTIVE = "CREATOR_ACTIVE",
    STREAM_ACTIVE = "STREAM_ACTIVE",
    CREATOR_OVERRIDE = "CREATOR_OVERRIDE"
}
export interface IAuthorityManager {
    getCurrentState(): AuthorityState;
    requestStreamAuthority(): boolean;
    revokeStreamAuthority(isEmergency?: boolean): void;
    canExecute(actionType: string): boolean;
}
export interface IStreamAutonomySystem {
    startAutonomy(): void;
    stopAutonomy(): void;
}
