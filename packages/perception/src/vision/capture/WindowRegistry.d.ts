import { IWindowRegistry } from '../../interfaces';
export declare class WindowRegistry implements IWindowRegistry {
    private windows;
    getVisibleWindows(): any[];
    getWindowBounds(title: string): {
        x: number;
        y: number;
        w: number;
        h: number;
    } | null;
    updateWindows(windows: any[]): void;
}
