export class MockWindowsProvider {
  public async spawnProcess(exePath: string, args: string[]): Promise<number> {
    console.log(`Spawning Windows process: ${exePath} ${args.join(' ')}`);
    return 12345;
  }
  
  public async sendMouseInput(x: number, y: number, click: boolean): Promise<void> {
    // Mock user32.dll SendInput
  }
  
  public async sendKeyboardInput(keys: string[]): Promise<void> {
    // Mock user32.dll SendInput
  }
}
