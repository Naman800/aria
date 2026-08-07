# @aria/logger

A production-grade, high-performance, asynchronous logging framework for the Aria VTuber Runtime.

## Why?
Aria is a real-time system. Synchronous `console.log()` calls block the Node.js event loop while writing to `stdout` or disk, causing frame drops and lip-sync desynchronization. 

This package provides a non-blocking `Logger` that immediately pushes logs to an in-memory, fixed-capacity ring buffer (`LogBuffer`). A background worker (`AsyncFlusher`) drains this buffer at regular intervals and routes the logs to registered `Transports` (Console, File).

## Usage

```typescript
import { Logger, ConsoleTransport, FileTransport } from '@aria/logger';

// 1. Initialize once at application startup
Logger.initialize({
  capacity: 10000,           // Buffer up to 10k logs in memory
  flushIntervalMs: 100,      // Flush to transports every 100ms
  transports: [
    new ConsoleTransport(),  // Pretty print to terminal
    new FileTransport('./logs') // Write JSONL to disk asynchronously
  ]
});

// 2. Create a contextual logger
const logger = new Logger('VisionSystem');

// 3. Log without blocking the event loop
logger.info('Detected new UI element', { x: 100, y: 200 });
logger.error('Failed to parse frame', new Error('Timeout'));

// 4. Graceful shutdown (flushes remaining buffer)
await Logger.shutdown();
```

## Architecture
- **LogBuffer**: Fixed-capacity array to prevent memory leaks under extreme backpressure. Older logs are dropped if the capacity is exceeded before a flush.
- **AsyncFlusher**: Uses an unreferenced `setInterval` to batch-drain the buffer, minimizing context switches.
- **Transports**: Extendable interface `ILogTransport`.
