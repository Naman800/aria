export class MockWindowsProvider {
    async spawnProcess(exePath, args) {
        console.log(`Spawning Windows process: ${exePath} ${args.join(' ')}`);
        return 12345;
    }
    async sendMouseInput(x, y, click) {
        // Mock user32.dll SendInput
    }
    async sendKeyboardInput(keys) {
        // Mock user32.dll SendInput
    }
}
