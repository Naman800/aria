import { IPermissionEngine } from '../interfaces';
export declare class PermissionEngine implements IPermissionEngine {
    validate(action: string, target: string): boolean;
}
