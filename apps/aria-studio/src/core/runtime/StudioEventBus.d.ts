import { AriaStudioEvent, KnownEventPayloads } from './EventRegistry';
export declare class StudioEventBus {
    private static instance;
    private emitter;
    private history;
    private constructor();
    static getInstance(): StudioEventBus;
    dispatch<K extends keyof KnownEventPayloads>(event: AriaStudioEvent<KnownEventPayloads[K]>): void;
    subscribe<K extends keyof KnownEventPayloads>(type: K, handler: (event: AriaStudioEvent<KnownEventPayloads[K]>) => void): () => void;
    subscribeAll(handler: (event: AriaStudioEvent) => void): () => void;
    getHistory(): AriaStudioEvent[];
}
export declare const studioEventBus: StudioEventBus;
