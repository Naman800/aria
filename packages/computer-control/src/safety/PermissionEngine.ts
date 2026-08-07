import { IPermissionEngine } from '../interfaces';

export class PermissionEngine implements IPermissionEngine {
  public validate(action: string, target: string): boolean {
    // Default Deny
    if (target.includes('Personal') || target.includes('Creator')) {
      return false;
    }
    return true; // Allow stream workspace targets
  }
}
