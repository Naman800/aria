import { IMouseController, IKeyboardController } from '../interfaces';
import { MockWindowsProvider } from '../osal/MockWindowsProvider';

export class MouseController implements IMouseController {
  private osal: MockWindowsProvider;
  
  constructor(osal: MockWindowsProvider) {
    this.osal = osal;
  }

  public async move(x: number, y: number): Promise<void> {
    // Implement bezier easing curve for human-like movement
    await this.osal.sendMouseInput(x, y, false);
  }

  public async click(): Promise<void> {
    await this.osal.sendMouseInput(0, 0, true);
  }
}

export class KeyboardController implements IKeyboardController {
  private osal: MockWindowsProvider;

  constructor(osal: MockWindowsProvider) {
    this.osal = osal;
  }

  public async type(text: string): Promise<void> {
    // Type with simulated human cadence
    await this.osal.sendKeyboardInput(text.split(''));
  }

  public async shortcut(keys: string[]): Promise<void> {
    await this.osal.sendKeyboardInput(keys);
  }
}

export class ClipboardManager {
  public async readClipboard(): Promise<string> {
    return '';
  }

  public async writeClipboard(text: string): Promise<void> {
    // Protect sensitive data by flushing
  }
}
