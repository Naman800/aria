# @aria/aria-runtime

**Implements:**
- [`06_Runtime/Runtime_Architecture.md`](../../06_Runtime/Runtime_Architecture.md) — Runtime Architecture
- [`07_Engineering/Repository_Architecture.md`](../../07_Engineering/Repository_Architecture.md) — Repository & Project Architecture
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

The `@aria/aria-runtime` package is the entry point and coordinator (bootstrap layer) of the headless real-time performance application driving Aria. 

It is responsible for assembling independent infrastructure packages, managing the application lifecycle (startup and shutdown), and facilitating dependency injection across all active subsystems.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Dependency Composition (Wiring config, logger, event bus) | ✅ `@aria/aria-runtime` |
| Application Lifecycle management (`start()`, `stop()`) | ✅ `@aria/aria-runtime` |
| Distributing the `RuntimeContext` via dependency injection | ✅ `@aria/aria-runtime` |
| Subsystem execution orchestration | ✅ `@aria/aria-runtime` |
| AI reasoning and character state decisions | ❌ Character Core (future module) |
| Live2D character animation rendering | ❌ Animation Runtime (future module) |
| Text-to-speech voice generation | ❌ Voice Runtime (future module) |
| Conversation pacing and topic management | ❌ Conversation Manager (future module) |

---

## Dependency Composition

Decoupled packages must never know about each other. 

For instance, the **Event Bus** should never directly depend on the **Logger** package to write errors. Instead, the composition layer (`@aria/aria-runtime`) instantiates both and wires them together via callbacks:

```
    Configuration Loading & Validation (@aria/config)
                           ↓
             Logger Creation (@aria/logger)
                           ↓
         Event Bus Initialization (@aria/events)
                           ↓
               [ RuntimeContext Assembled ]
             (Holds Logger, EventBus, Configs)
                           ↓
        Dependency Injection into Subsystem Engines
```

### Why Composition Belongs in the Runtime (Not Infrastructure)

Putting composition in infrastructure packages violates the **Single Responsibility Principle** and ruins **modularity**.
1. **Loose Coupling**: If the `@aria/events` package directly instantiated or imported `@aria/logger`, it would be tightly coupled. You could not reuse the Event Bus in another tool without also carrying the Logger dependency.
2. **Context Independence**: Subsystems should consume interfaces (like `ILogger` or `IEventBus`) and remain completely agnostic to their actual configuration or concrete implementations.
3. **Testability**: Because dependencies are injected, tests can mock the event bus or logger easily without wrestling with internal global state or side effects inside those libraries.

---

## Runtime Lifecycle

The runtime implements a strict state machine:

```
             [ Idle ]
                │
                │ start()
                ▼
           [ Starting ]
                │ (Validates config, instantiates logger,
                │  sets up EventBus, registers lifecycle listeners)
                ▼
            [ Running ]  ◄── (Emits 'runtime:started')
                │
                │ stop()
                ▼
           [ Stopping ]  ◄── (Emits 'runtime:shutdown')
                │ (Flushes logger, removes listeners,
                │  deallocates Context)
                ▼
             [ Idle ]
```

- **runtime:started**: Broadcast when the engine is fully initialised and ready to begin performance operations.
- **runtime:shutdown**: Broadcast when a shutdown signal is received, allowing active systems (like Memory archiving) to finalize their state before termination.

---

## Public API

### `createRuntime(options): IRuntime`
The factory function used to instantiate a new runtime runner.

```ts
import { createRuntime } from '@aria/aria-runtime';

const runtime = createRuntime({
  rawRuntimeConfig: {
    modelPath: './assets/live2d/aria',
    voiceProfile: 'en-US-Aria-Neutral',
    targetFps: 60,
  },
  rawEnvConfig: {
    nodeEnv: 'production',
    debugMode: false,
  }
});
```

### `start(): Promise<void>`
Initializes the runtime. This will validate configuration using `@aria/config` schemas and throw `RuntimeInitError` if validation fails.

```ts
try {
  await runtime.start();
  console.log('Runtime is now running!');
} catch (err) {
  console.error('Failed to initialize runtime:', err);
}
```

### `getContext(): RuntimeContext`
Exposes the initialized logger, eventBus, config, and env objects. Throws an error if called before the runtime is in the `running` state.

```ts
const { logger, eventBus, config } = runtime.getContext();
logger.info('Ready to register subsystems.');
```

### `stop(reason?: string): Promise<void>`
Triggers a clean shutdown of the runtime. Disposes of context, notifies listeners via `runtime:shutdown`, and resets the state to `idle`.

```ts
await runtime.stop('system_maintenance');
```

---

## Future Extension Points

- **Subsystem Registration Registry**: A future registry that allows automated registration of engines (e.g. Memory, Emotion, TTS) into the lifecycle loop via context injection.
- **Signal Handlers**: Automatic hookups to `process.on('SIGINT')` or `process.on('SIGTERM')` to trigger clean shutdown sequences on host environment events.
- **Heartbeat Loop Driver**: Hooking up the background heartbeat ticker directly into the Runtime lifecycle to coordinate passive execution states.

---

## Running Tests

```bash
pnpm --filter @aria/aria-runtime test
```
