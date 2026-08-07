import { IWorkspaceManager } from '../interfaces';
export declare class WorkspaceManager implements IWorkspaceManager {
    private readonly ariaWorkspaceRoot;
    resolvePath(logicalPath: string): string;
    launchApplication(appId: string): Promise<number>;
}
