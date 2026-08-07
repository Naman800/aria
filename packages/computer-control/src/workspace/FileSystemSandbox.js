export class FileSystemSandbox {
    allowedPaths = ['C:\\Aria_Workspace\\Assets', 'C:\\Aria_Workspace\\Downloads'];
    validateAccess(targetPath) {
        return this.allowedPaths.some(p => targetPath.startsWith(p));
    }
}
