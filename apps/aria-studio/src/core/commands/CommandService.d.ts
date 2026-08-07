export interface ICommand {
    id: string;
    title: string;
    execute: (...args: any[]) => Promise<void> | void;
    undo?: () => Promise<void> | void;
}
export declare class CommandService {
    private static instance;
    private commands;
    private history;
    private undoIndex;
    private constructor();
    static getInstance(): CommandService;
    registerCommand(command: ICommand): void;
    getCommands(): ICommand[];
    execute(id: string, ...args: any[]): Promise<void>;
    undo(): Promise<void>;
    redo(): Promise<void>;
}
export declare const commandService: CommandService;
