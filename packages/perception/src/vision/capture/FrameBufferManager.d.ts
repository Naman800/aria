export declare class FrameBufferManager {
    private buffer;
    private readonly MAX_FRAMES;
    pushFrame(frame: Buffer): void;
    getLatestFrame(): Buffer | null;
}
