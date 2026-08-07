export class WindowManager {
    async moveWindow(title, x, y) { }
    async resizeWindow(title, w, h) { }
    async focusWindow(title) { }
}
export class ApplicationManager {
    async launchApplication(profileId) {
        // Resolves "Twitter" to "chrome.exe --profile-directory=Aria --app=twitter.com"
        return 1234;
    }
}
