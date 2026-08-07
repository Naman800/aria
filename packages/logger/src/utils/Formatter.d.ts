import { LogEntry } from '../interfaces';
export declare class LogFormatter {
    static formatJSON(entry: LogEntry): string;
    static formatConsole(entry: LogEntry): string;
}
