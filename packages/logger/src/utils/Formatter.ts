import { LogEntry, LogLevel } from '../interfaces';

export class LogFormatter {
  public static formatJSON(entry: LogEntry): string {
    return JSON.stringify({
      time: new Date(entry.timestamp).toISOString(),
      level: String(entry.level).toLowerCase(),
      context: entry.context,
      msg: entry.message,
      ...(entry.metadata && { meta: entry.metadata }),
      ...(entry.error && { err: { message: entry.error.message, stack: entry.error.stack } })
    });
  }

  public static formatConsole(entry: LogEntry): string {
    const time = new Date(entry.timestamp).toISOString().split('T')[1].slice(0, -1);
    const levelStr = String(entry.level).toUpperCase().padEnd(5, ' ');
    let out = `[${time}] ${levelStr} [${entry.context}] ${entry.message}`;
    if (entry.metadata) {
      out += ` ${JSON.stringify(entry.metadata)}`;
    }
    if (entry.error) {
      out += `\n    ${entry.error.stack || entry.error.message}`;
    }
    return out + '\n';
  }
}
