import { IAuthorityManager, AuthorityState } from '../interfaces';
export declare class AuthorityManager implements IAuthorityManager {
    private currentState;
    getCurrentState(): AuthorityState;
    requestStreamAuthority(): boolean;
    revokeStreamAuthority(isEmergency?: boolean): void;
    canExecute(actionType: string): boolean;
}
