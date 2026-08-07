import { IMouseController, IKeyboardController } from '../interfaces';
import { MockWindowsProvider } from '../osal/MockWindowsProvider';
export declare class MouseController implements IMouseController {
    private osal;
    constructor(osal: MockWindowsProvider);
    move(x: number, y: number): Promise<void>;
    click(): Promise<void>;
}
export declare class KeyboardController implements IKeyboardController {
    private osal;
    constructor(osal: MockWindowsProvider);
    type(text: string): Promise<void>;
    shortcut(keys: string[]): Promise<void>;
}
export declare class ClipboardManager {
    readClipboard(): Promise<string>;
    writeClipboard(text: string): Promise<void>;
}
