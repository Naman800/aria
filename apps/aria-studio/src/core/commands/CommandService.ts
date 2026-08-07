export interface ICommand {
  id: string;
  title: string;
  execute: (...args: any[]) => Promise<void> | void;
  undo?: () => Promise<void> | void;
}

export class CommandService {
  private static instance: CommandService;
  private commands = new Map<string, ICommand>();
  private history: ICommand[] = [];
  private undoIndex = -1;

  private constructor() {}

  public static getInstance(): CommandService {
    if (!CommandService.instance) {
      CommandService.instance = new CommandService();
    }
    return CommandService.instance;
  }

  public registerCommand(command: ICommand): void {
    this.commands.set(command.id, command);
  }

  public getCommands(): ICommand[] {
    return Array.from(this.commands.values());
  }

  public async execute(id: string, ...args: any[]): Promise<void> {
    const cmd = this.commands.get(id);
    if (!cmd) throw new Error(`Command not found: ${id}`);

    await cmd.execute(...args);

    if (cmd.undo) {
      // Remove any redo history
      this.history = this.history.slice(0, this.undoIndex + 1);
      this.history.push(cmd);
      this.undoIndex++;
    }
  }

  public async undo(): Promise<void> {
    if (this.undoIndex < 0) return;
    const cmd = this.history[this.undoIndex];
    if (cmd.undo) {
      await cmd.undo();
      this.undoIndex--;
    }
  }

  public async redo(): Promise<void> {
    if (this.undoIndex >= this.history.length - 1) return;
    this.undoIndex++;
    const cmd = this.history[this.undoIndex];
    await cmd.execute();
  }
}

export const commandService = CommandService.getInstance();
