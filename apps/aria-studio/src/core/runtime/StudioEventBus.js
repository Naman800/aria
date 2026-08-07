import EventEmitter from 'eventemitter3';
const MAX_HISTORY_SIZE = 1000;
export class StudioEventBus {
    static instance;
    emitter = new EventEmitter();
    history = [];
    constructor() { }
    static getInstance() {
        if (!StudioEventBus.instance) {
            StudioEventBus.instance = new StudioEventBus();
        }
        return StudioEventBus.instance;
    }
    dispatch(event) {
        // Keep history bounded
        if (this.history.length >= MAX_HISTORY_SIZE) {
            this.history.shift();
        }
        this.history.push(event);
        // Emit strongly typed event
        this.emitter.emit(event.type, event);
        // Emit wildcard for global listeners (like Event Console)
        this.emitter.emit('*', event);
    }
    subscribe(type, handler) {
        this.emitter.on(type, handler);
        return () => this.emitter.off(type, handler);
    }
    subscribeAll(handler) {
        this.emitter.on('*', handler);
        return () => this.emitter.off('*', handler);
    }
    getHistory() {
        return [...this.history];
    }
}
export const studioEventBus = StudioEventBus.getInstance();
