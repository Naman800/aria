export class BrowserStateStore {
    state = {
        status: 'offline',
        activeProfile: null,
        sessions: [],
        activeTabs: [],
        currentTask: null
    };
    getState() {
        return { ...this.state };
    }
    setStatus(status) {
        this.state.status = status;
        this.emitChange();
    }
    setActiveProfile(profile) {
        this.state.activeProfile = profile;
        this.emitChange();
    }
    emitChange() {
        // In real implementation, this would emit to the Event Bus
    }
}
