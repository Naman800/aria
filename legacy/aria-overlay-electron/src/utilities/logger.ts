export class Logger {
  private prefix: string;

  constructor(prefix: string = 'ElectronOverlay') {
    this.prefix = `[${prefix}]`;
  }

  public info(message: string, ...args: any[]): void {
    console.log(`${this.prefix} INFO: ${message}`, ...args);
  }

  public warn(message: string, ...args: any[]): void {
    console.warn(`${this.prefix} WARN: ${message}`, ...args);
  }

  public error(message: string, ...args: any[]): void {
    console.error(`${this.prefix} ERROR: ${message}`, ...args);
  }

  public debug(message: string, ...args: any[]): void {
    console.debug(`${this.prefix} DEBUG: ${message}`, ...args);
  }
}

export const logger = new Logger();
