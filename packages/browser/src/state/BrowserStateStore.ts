export interface IBrowserState {
  status: 'offline' | 'starting' | 'online' | 'crashed';
  activeProfile: string | null;
  sessions: string[];
  activeTabs: string[];
  currentTask: string | null;
}

export class BrowserStateStore {
  private state: IBrowserState = {
    status: 'offline',
    activeProfile: null,
    sessions: [],
    activeTabs: [],
    currentTask: null
  };

  public getState(): IBrowserState {
    return { ...this.state };
  }

  public setStatus(status: IBrowserState['status']) {
    this.state.status = status;
    this.emitChange();
  }

  public setActiveProfile(profile: string) {
    this.state.activeProfile = profile;
    this.emitChange();
  }

  private emitChange() {
    // In real implementation, this would emit to the Event Bus
  }
}
