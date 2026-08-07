import { ILogTransport, LogEntry } from '../interfaces';
import { LogFormatter } from '../utils/Formatter';

export class ConsoleTransport implements ILogTransport {
  public write(entries: LogEntry[]): void {
    let output = '';
    for (let i = 0; i < entries.length; i++) {
      output += LogFormatter.formatConsole(entries[i]);
    }
    // High performance synchronous write to stdout (avoids console.log overhead)
    process.stdout.write(output);
  }

  public async flush(): Promise<void> {
    // process.stdout is usually synchronously flushed, or un-flushable manually in Node.
  }
}
