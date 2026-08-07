export class SceneHistory {
    history = [];
    logTransition(scene) {
        this.history.push({ scene, timestamp: Date.now() });
    }
    getRecentTransitions(limit = 10) {
        return this.history.slice(-limit);
    }
}
