export class ActionRecorder {
    logs = [];
    recordClick(selector, url) {
        this.logs.push({ type: 'click', selector, url, timestamp: Date.now() });
    }
    recordType(selector, textLength) {
        this.logs.push({ type: 'type', selector, length: textLength, timestamp: Date.now() });
    }
    getLogs() {
        return this.logs;
    }
}
