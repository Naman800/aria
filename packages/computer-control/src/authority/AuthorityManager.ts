import { IAuthorityManager, AuthorityState } from '../interfaces';

export class AuthorityManager implements IAuthorityManager {
  private currentState: AuthorityState = AuthorityState.CREATOR_ACTIVE;

  public getCurrentState(): AuthorityState {
    return this.currentState;
  }

  public requestStreamAuthority(): boolean {
    if (this.currentState === AuthorityState.CREATOR_OVERRIDE) {
      console.log('Cannot grant stream authority during a Creator Override.');
      return false;
    }
    this.currentState = AuthorityState.STREAM_ACTIVE;
    console.log('Authority transitioned to STREAM_ACTIVE. Aria is now performing.');
    return true;
  }

  public revokeStreamAuthority(isEmergency = false): void {
    this.currentState = isEmergency ? AuthorityState.CREATOR_OVERRIDE : AuthorityState.CREATOR_ACTIVE;
    console.log(`Authority transitioned to ${this.currentState}. Creator has control.`);
  }

  public canExecute(actionType: string): boolean {
    // Basic routing: If it's a privileged action, require Creator Authority
    const privilegedActions = ['StartStream', 'ChangeTitle', 'AccessCreatorWorkspace'];
    
    if (privilegedActions.includes(actionType)) {
      if (this.currentState === AuthorityState.STREAM_ACTIVE) {
        console.warn(`[AuthorityManager] BLOCKED: ${actionType} requires Creator Authority.`);
        return false;
      }
      return true;
    }

    // Performance actions (chatting, browsing) are allowed during Stream Authority
    if (this.currentState === AuthorityState.CREATOR_OVERRIDE) {
      console.warn(`[AuthorityManager] BLOCKED: ${actionType} rejected due to active Creator Override.`);
      return false;
    }

    return true;
  }
}
