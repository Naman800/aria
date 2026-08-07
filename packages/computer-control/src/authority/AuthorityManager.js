import { AuthorityState } from '../interfaces';
export class AuthorityManager {
    currentState = AuthorityState.CREATOR_ACTIVE;
    getCurrentState() {
        return this.currentState;
    }
    requestStreamAuthority() {
        if (this.currentState === AuthorityState.CREATOR_OVERRIDE) {
            console.log('Cannot grant stream authority during a Creator Override.');
            return false;
        }
        this.currentState = AuthorityState.STREAM_ACTIVE;
        console.log('Authority transitioned to STREAM_ACTIVE. Aria is now performing.');
        return true;
    }
    revokeStreamAuthority(isEmergency = false) {
        this.currentState = isEmergency ? AuthorityState.CREATOR_OVERRIDE : AuthorityState.CREATOR_ACTIVE;
        console.log(`Authority transitioned to ${this.currentState}. Creator has control.`);
    }
    canExecute(actionType) {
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
