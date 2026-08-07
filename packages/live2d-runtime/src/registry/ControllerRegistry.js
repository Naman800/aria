export class ControllerRegistry {
    controllers = [];
    register(controller) {
        this.controllers.push(controller);
    }
    remove(controllerId) {
        this.controllers = this.controllers.filter(c => c.id !== controllerId);
    }
    tickAll(clock, mixer) {
        for (let i = 0; i < this.controllers.length; i++) {
            this.controllers[i].tick(clock, mixer);
        }
    }
    getCount() {
        return this.controllers.length;
    }
}
