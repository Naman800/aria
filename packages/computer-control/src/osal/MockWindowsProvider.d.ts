export declare class MockWindowsProvider {
    spawnProcess(exePath: string, args: string[]): Promise<number>;
    sendMouseInput(x: number, y: number, click: boolean): Promise<void>;
    sendKeyboardInput(keys: string[]): Promise<void>;
}
