import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Logger } from '../src/core/Logger';
import { ConsoleTransport } from '../src/transports/ConsoleTransport';
import { LogLevel } from '../src/interfaces';
describe('Logger', () => {
    let consoleTransport;
    beforeEach(() => {
        consoleTransport = new ConsoleTransport();
        vi.spyOn(consoleTransport, 'write').mockImplementation(() => { });
        Logger.initialize({
            capacity: 100,
            flushIntervalMs: 10,
            transports: [consoleTransport]
        });
    });
    afterEach(async () => {
        await Logger.shutdown();
        vi.restoreAllMocks();
    });
    it('should push log entries to the buffer without blocking', () => {
        const logger = new Logger('TestContext');
        const start = performance.now();
        logger.info('Test message');
        const duration = performance.now() - start;
        // Should be extremely fast (under 1ms)
        expect(duration).toBeLessThan(5);
    });
    it('should flush logs asynchronously via AsyncFlusher', async () => {
        const logger = new Logger('TestContext');
        logger.warn('Test async flush');
        // Wait for the interval to flush
        await new Promise(resolve => setTimeout(resolve, 30));
        expect(consoleTransport.write).toHaveBeenCalled();
        const calls = vi.mocked(consoleTransport.write).mock.calls;
        expect(calls[0][0][0].message).toBe('Test async flush');
        expect(calls[0][0][0].level).toBe(LogLevel.WARN);
    });
});
