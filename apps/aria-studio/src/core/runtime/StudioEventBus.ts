import EventEmitter from 'eventemitter3';
import { AriaStudioEvent, KnownEventPayloads } from './EventRegistry';

const MAX_HISTORY_SIZE = 1000;

export class StudioEventBus {
  private static instance: StudioEventBus;
  private emitter = new EventEmitter();
  private history: AriaStudioEvent[] = [];

  private constructor() {}

  public static getInstance(): StudioEventBus {
    if (!StudioEventBus.instance) {
      StudioEventBus.instance = new StudioEventBus();
    }
    return StudioEventBus.instance;
  }

  public dispatch<K extends keyof KnownEventPayloads>(event: AriaStudioEvent<KnownEventPayloads[K]>): void {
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

  public subscribe<K extends keyof KnownEventPayloads>(
    type: K, 
    handler: (event: AriaStudioEvent<KnownEventPayloads[K]>) => void
  ): () => void {
    this.emitter.on(type, handler);
    return () => this.emitter.off(type, handler);
  }

  public subscribeAll(handler: (event: AriaStudioEvent) => void): () => void {
    this.emitter.on('*', handler);
    return () => this.emitter.off('*', handler);
  }

  public getHistory(): AriaStudioEvent[] {
    return [...this.history];
  }
}

export const studioEventBus = StudioEventBus.getInstance();
