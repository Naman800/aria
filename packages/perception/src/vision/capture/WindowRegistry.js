export class WindowRegistry {
    windows = [];
    getVisibleWindows() {
        return this.windows;
    }
    getWindowBounds(title) {
        const win = this.windows.find(w => w.title.includes(title));
        return win ? win.bounds : null;
    }
    updateWindows(windows) {
        this.windows = windows;
        // Emit window.detected
    }
}
