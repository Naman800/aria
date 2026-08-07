export class WindowManager {
  public async moveWindow(title: string, x: number, y: number): Promise<void> {}
  public async resizeWindow(title: string, w: number, h: number): Promise<void> {}
  public async focusWindow(title: string): Promise<void> {}
}

export class ApplicationManager {
  public async launchApplication(profileId: string): Promise<number> {
    // Resolves "Twitter" to "chrome.exe --profile-directory=Aria --app=twitter.com"
    return 1234;
  }
}
