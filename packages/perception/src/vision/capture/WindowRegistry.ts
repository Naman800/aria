import { IWindowRegistry } from '../../interfaces';

export class WindowRegistry implements IWindowRegistry {
  private windows: any[] = [];

  public getVisibleWindows(): any[] {
    return this.windows;
  }

  public getWindowBounds(title: string): { x: number; y: number; w: number; h: number } | null {
    const win = this.windows.find(w => w.title.includes(title));
    return win ? win.bounds : null;
  }

  public updateWindows(windows: any[]) {
    this.windows = windows;
    // Emit window.detected
  }
}
