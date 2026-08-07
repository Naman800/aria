export interface IBrowserState {
    status: 'offline' | 'starting' | 'online' | 'crashed';
    activeProfile: string | null;
    sessions: string[];
    activeTabs: string[];
    currentTask: string | null;
}
export declare class BrowserStateStore {
    private state;
    getState(): IBrowserState;
    setStatus(status: IBrowserState['status']): void;
    setActiveProfile(profile: string): void;
    private emitChange;
}
