import { commandService } from '../commands/CommandService';
export class KeybindingService {
    static instance;
    keybindings = new Map(); // shortcut -> commandId
    constructor() {
        window.addEventListener('keydown', this.handleKeyDown.bind(this));
    }
    static getInstance() {
        if (!KeybindingService.instance) {
            KeybindingService.instance = new KeybindingService();
        }
        return KeybindingService.instance;
    }
    registerShortcut(shortcut, commandId) {
        // Normalize shortcut to lowercase
        this.keybindings.set(shortcut.toLowerCase(), commandId);
    }
    handleKeyDown(e) {
        // Avoid triggering in inputs
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
            return;
        }
        const keys = [];
        if (e.ctrlKey || e.metaKey)
            keys.push('ctrl');
        if (e.shiftKey)
            keys.push('shift');
        if (e.altKey)
            keys.push('alt');
        keys.push(e.key.toLowerCase());
        const shortcut = keys.join('+');
        const commandId = this.keybindings.get(shortcut);
        if (commandId) {
            e.preventDefault();
            commandService.execute(commandId).catch(err => {
                console.error(`Failed to execute shortcut command ${commandId}:`, err);
            });
        }
    }
}
export const keybindingService = KeybindingService.getInstance();
