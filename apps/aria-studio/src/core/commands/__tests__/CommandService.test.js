import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CommandService } from '../CommandService';
describe('CommandService', () => {
    let commandService;
    beforeEach(() => {
        // We access the private constructor via any for testing, 
        // or just use the singleton if we clear it.
        // For simplicity, we use the singleton and clear history.
        commandService = CommandService.getInstance();
        commandService.commands.clear();
        commandService.history = [];
        commandService.undoIndex = -1;
    });
    it('should register and execute a command', async () => {
        const executeSpy = vi.fn();
        commandService.registerCommand({
            id: 'test.cmd',
            title: 'Test Command',
            execute: executeSpy
        });
        await commandService.execute('test.cmd', 'arg1', 'arg2');
        expect(executeSpy).toHaveBeenCalledWith('arg1', 'arg2');
    });
    it('should support undo and redo', async () => {
        let state = 0;
        commandService.registerCommand({
            id: 'test.increment',
            title: 'Increment',
            execute: async () => { state += 1; },
            undo: async () => { state -= 1; }
        });
        await commandService.execute('test.increment');
        expect(state).toBe(1);
        await commandService.undo();
        expect(state).toBe(0);
        await commandService.redo();
        expect(state).toBe(1);
    });
    it('should clear redo stack when a new command is executed', async () => {
        let state = 0;
        commandService.registerCommand({
            id: 'test.increment',
            title: 'Increment',
            execute: async () => { state += 1; },
            undo: async () => { state -= 1; }
        });
        await commandService.execute('test.increment'); // +1
        await commandService.execute('test.increment'); // +2
        await commandService.undo(); // back to 1
        // Redo stack has 1 item. Now execute a new command.
        commandService.registerCommand({
            id: 'test.decrement',
            title: 'Decrement',
            execute: async () => { state -= 1; },
            undo: async () => { state += 1; }
        });
        await commandService.execute('test.decrement'); // now 0
        // We should not be able to redo the second increment anymore
        await commandService.redo();
        expect(state).toBe(0); // Nothing changed
    });
});
