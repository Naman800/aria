export class FileSystemSandbox {
  private allowedPaths = ['C:\\Aria_Workspace\\Assets', 'C:\\Aria_Workspace\\Downloads'];
  
  public validateAccess(targetPath: string): boolean {
    return this.allowedPaths.some(p => targetPath.startsWith(p));
  }
}
