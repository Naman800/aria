import { commandService } from '../commands/CommandService';

export class KeybindingService {
  private static instance: KeybindingService;
  private keybindings = new Map<string, string>(); // shortcut -> commandId

  private constructor() {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  public static getInstance(): KeybindingService {
    if (!KeybindingService.instance) {
      KeybindingService.instance = new KeybindingService();
    }
    return KeybindingService.instance;
  }

  public registerShortcut(shortcut: string, commandId: string): void {
    // Normalize shortcut to lowercase
    this.keybindings.set(shortcut.toLowerCase(), commandId);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // Avoid triggering in inputs
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
      return;
    }

    const keys = [];
    if (e.ctrlKey || e.metaKey) keys.push('ctrl');
    if (e.shiftKey) keys.push('shift');
    if (e.altKey) keys.push('alt');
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
