import { IComputerControlKernel, IWorkspaceManager, IPermissionEngine, IMouseController, IKeyboardController, IAuthorityManager } from '../interfaces';

export class ComputerControlKernel implements IComputerControlKernel {
  public workspace: IWorkspaceManager;
  public permissions: IPermissionEngine;
  public mouse: IMouseController;
  public keyboard: IKeyboardController;
  public authority: IAuthorityManager;

  constructor(workspace: IWorkspaceManager, permissions: IPermissionEngine, mouse: IMouseController, keyboard: IKeyboardController, authority: IAuthorityManager) {
    this.workspace = workspace;
    this.permissions = permissions;
    this.mouse = mouse;
    this.keyboard = keyboard;
    this.authority = authority;
  }

  public async executeAction(action: any): Promise<void> {
    if (!this.authority.canExecute(action.type)) {
       console.error(`Authority denied for ${action.type}`);
       return;
    }

    if (!this.permissions.validate(action.type, action.target)) {
      console.error(`Permission denied for ${action.type} on ${action.target}`);
      // Emit action.failed
      return;
    }
    console.log(`Executing ${action.type}...`);
  }

  public emergencyStop(): void {
    console.log('EMERGENCY STOP TRIGGERED! Halting all computer control.');
    // Emit emergency.stop
  }
}
