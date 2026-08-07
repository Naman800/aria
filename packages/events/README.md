# @aria/events

**Implements:**
- [`06_Runtime/Runtime_Architecture.md §6 (Event System)`](../../06_Runtime/Runtime_Architecture.md)
- [`07_Engineering/Repository_Architecture.md §8 (Event System Philosophy)`](../../07_Engineering/Repository_Architecture.md)
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

This package contains the **concrete implementation** of the Aria Event Bus — the central nervous system of the entire platform.

All module communication in the Aria Runtime happens exclusively through the Event Bus. No module calls another module directly.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Registering listeners | ✅ `EventBus` |
| Removing listeners | ✅ `EventBus` |
| Dispatching events to listeners | ✅ `EventBus` |
| Isolating listener failures | ✅ `EventBus` |
| Creating event envelopes | ✅ `createEvent` |
| Defining event types & payloads | ❌ `@aria/contracts` |
| Logging errors | ❌ Host app (wired via `onListenerError`) |
| Character logic, AI, streaming | ❌ Never |

---

## Dispatch Modes

Each event type specifies its own dispatch policy in `@aria/contracts/EventDispatchMap`:

| Mode | Behaviour | Example Events |
|---|---|---|
| `Sequential` | Listeners awaited one-by-one in subscription order | `character:intent`, `character:emotion_changed`, `stream:started` |
| `Parallel` | All listeners invoked concurrently via `Promise.allSettled` | `runtime:heartbeat`, `viewer:chat_message`, `viewer:join` |

**Why separate modes?** Character state transitions must be ordered (the Emotion Engine must update *before* the Character Core reasons about the new mood). High-frequency viewer events, however, are processed by independent subsystems and benefit from parallel execution.

---

## Why Event Creation is Separate from Dispatch

The `EventBus` transports events. It does **not** construct them.

`createEvent()` is the dedicated factory that stamps every event with a UUID, timestamp, and source module name. This separation ensures:
1. Consistent metadata on every event regardless of origin.
2. The Event Bus has zero knowledge of business logic.
3. Factories can be tested independently.

```ts
// Correct usage
import { createEvent } from '@aria/events';
import { EventNames } from '@aria/contracts';

const event = createEvent(EventNames.VIEWER_CHAT_MESSAGE, payload, 'PerceptionSystem');
await eventBus.emit(event);
```

---

## Package Boundaries

```
@aria/contracts   (defines interfaces, types, EventPayloadMap)
      ↑
@aria/events      (implements IEventBus, exports EventBus + createEvent)
      ↑
apps/aria-runtime (wires the EventBus, passes logger via onListenerError)
apps/aria-studio
```

**Rules:**
- `@aria/events` depends **only** on `@aria/contracts`.
- `@aria/events` does **not** depend on any app.
- Apps consume `@aria/events` — never the reverse.
- No circular dependencies.

---

## Error Handling

The `EventBus` never re-throws listener errors. This prevents a single misbehaving listener from crashing the entire runtime.

Errors are routed to the optional `onListenerError` callback. The host application (not this package) is responsible for connecting this to the logger:

```ts
// In apps/aria-runtime
const bus = new EventBus({
  onListenerError: ({ eventType, error }) => {
    logger.error(`Listener error on ${eventType}`, error);
  },
});
```

---

## Future Extension Points

The architecture is intentionally designed to support future additions without breaking existing callers:

- **Listener priority** — the `on()` signature can accept a priority option.
- **Middleware** — pre/post dispatch hooks can be layered before the listener call.
- **Namespaces** — event type prefixes could scope buses per subsystem.
- **Event replay** — a replay buffer could be added transparently.
- **Sticky events** — a "last value" cache for new late-joining subscribers.

None of these are implemented. The interface is designed to accommodate them.

---

## Running Tests

```bash
pnpm --filter @aria/events test
```
