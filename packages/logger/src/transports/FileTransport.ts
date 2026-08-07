import { ILogTransport, LogEntry } from '../interfaces';
import { LogFormatter } from '../utils/Formatter';
import * as fs from 'fs';
import * as path from 'path';

export class FileTransport implements ILogTransport {
  private logStream: fs.WriteStream | null = null;
  private logFilePath: string;

  constructor(logDir: string = './logs') {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    const date = new Date().toISOString().split('T')[0];
    this.logFilePath = path.join(logDir, `aria-${date}.log`);
    this.openStream();
  }

  private openStream() {
    if (this.logStream) {
      this.logStream.end();
    }
    this.logStream = fs.createWriteStream(this.logFilePath, { flags: 'a', encoding: 'utf8' });
    this.logStream.on('error', (err) => {
      console.error(`[FileTransport] Failed to write to log file: ${err.message}`);
    });
  }

  public write(entries: LogEntry[]): void {
    if (!this.logStream) return;
    
    let output = '';
    for (let i = 0; i < entries.length; i++) {
      output += LogFormatter.formatJSON(entries[i]) + '\n';
    }
    
    this.logStream.write(output);
  }

  public async flush(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.logStream) return resolve();
      
      this.logStream.write('', () => {
        resolve();
      });
    });
  }
}
