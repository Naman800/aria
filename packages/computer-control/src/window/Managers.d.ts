export declare class WindowManager {
    moveWindow(title: string, x: number, y: number): Promise<void>;
    resizeWindow(title: string, w: number, h: number): Promise<void>;
    focusWindow(title: string): Promise<void>;
}
export declare class ApplicationManager {
    launchApplication(profileId: string): Promise<number>;
}
