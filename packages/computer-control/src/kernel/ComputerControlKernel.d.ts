import { IComputerControlKernel, IWorkspaceManager, IPermissionEngine, IMouseController, IKeyboardController, IAuthorityManager } from '../interfaces';
export declare class ComputerControlKernel implements IComputerControlKernel {
    workspace: IWorkspaceManager;
    permissions: IPermissionEngine;
    mouse: IMouseController;
    keyboard: IKeyboardController;
    authority: IAuthorityManager;
    constructor(workspace: IWorkspaceManager, permissions: IPermissionEngine, mouse: IMouseController, keyboard: IKeyboardController, authority: IAuthorityManager);
    executeAction(action: any): Promise<void>;
    emergencyStop(): void;
}
