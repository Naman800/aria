export declare class KeybindingService {
    private static instance;
    private keybindings;
    private constructor();
    static getInstance(): KeybindingService;
    registerShortcut(shortcut: string, commandId: string): void;
    private handleKeyDown;
}
export declare const keybindingService: KeybindingService;
