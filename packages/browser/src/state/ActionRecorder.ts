export class ActionRecorder {
  private logs: any[] = [];

  public recordClick(selector: string, url: string) {
    this.logs.push({ type: 'click', selector, url, timestamp: Date.now() });
  }

  public recordType(selector: string, textLength: number) {
    this.logs.push({ type: 'type', selector, length: textLength, timestamp: Date.now() });
  }

  public getLogs() {
    return this.logs;
  }
}
