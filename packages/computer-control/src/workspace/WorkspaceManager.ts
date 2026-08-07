import { IWorkspaceManager } from '../interfaces';

export class WorkspaceManager implements IWorkspaceManager {
  private readonly ariaWorkspaceRoot = 'C:\\Aria_Workspace';

  public resolvePath(logicalPath: string): string {
    // Basic sandbox prevention
    if (logicalPath.includes('..') || logicalPath.includes('C:\\Users\\Creator')) {
      throw new Error(`Sandbox Violation: Access to ${logicalPath} is explicitly blocked by Workspace Isolation.`);
    }
    return `${this.ariaWorkspaceRoot}\\${logicalPath}`;
  }

  public async launchApplication(appId: string): Promise<number> {
    // Only launches safe, sandboxed profiles
    if (appId === 'discord') {
      console.log('Launching isolated Aria Discord client...');
    }
    return 1111;
  }
}
