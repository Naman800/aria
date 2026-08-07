export class CommandService {
    static instance;
    commands = new Map();
    history = [];
    undoIndex = -1;
    constructor() { }
    static getInstance() {
        if (!CommandService.instance) {
            CommandService.instance = new CommandService();
        }
        return CommandService.instance;
    }
    registerCommand(command) {
        this.commands.set(command.id, command);
    }
    getCommands() {
        return Array.from(this.commands.values());
    }
    async execute(id, ...args) {
        const cmd = this.commands.get(id);
        if (!cmd)
            throw new Error(`Command not found: ${id}`);
        await cmd.execute(...args);
        if (cmd.undo) {
            // Remove any redo history
            this.history = this.history.slice(0, this.undoIndex + 1);
            this.history.push(cmd);
            this.undoIndex++;
        }
    }
    async undo() {
        if (this.undoIndex < 0)
            return;
        const cmd = this.history[this.undoIndex];
        if (cmd.undo) {
            await cmd.undo();
            this.undoIndex--;
        }
    }
    async redo() {
        if (this.undoIndex >= this.history.length - 1)
            return;
        this.undoIndex++;
        const cmd = this.history[this.undoIndex];
        await cmd.execute();
    }
}
export const commandService = CommandService.getInstance();
