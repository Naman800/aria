export declare class ActionRecorder {
    private logs;
    recordClick(selector: string, url: string): void;
    recordType(selector: string, textLength: number): void;
    getLogs(): any[];
}
