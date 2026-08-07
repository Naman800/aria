export class MouseController {
    osal;
    constructor(osal) {
        this.osal = osal;
    }
    async move(x, y) {
        // Implement bezier easing curve for human-like movement
        await this.osal.sendMouseInput(x, y, false);
    }
    async click() {
        await this.osal.sendMouseInput(0, 0, true);
    }
}
export class KeyboardController {
    osal;
    constructor(osal) {
        this.osal = osal;
    }
    async type(text) {
        // Type with simulated human cadence
        await this.osal.sendKeyboardInput(text.split(''));
    }
    async shortcut(keys) {
        await this.osal.sendKeyboardInput(keys);
    }
}
export class ClipboardManager {
    async readClipboard() {
        return '';
    }
    async writeClipboard(text) {
        // Protect sensitive data by flushing
    }
}
