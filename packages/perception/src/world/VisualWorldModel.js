export class VisualWorldModel {
    state = new Map();
    activeScene = null;
    queryState(entity) {
        return this.state.get(entity);
    }
    getActiveScene() {
        return this.activeScene;
    }
    updateState(entity, value) {
        this.state.set(entity, value);
        // Emit event: world.state_changed
    }
    updateScene(scene) {
        this.activeScene = scene;
        // Emit event: scene.changed
    }
}
