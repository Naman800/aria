# @aria/context-builder

**Implements:**
- [`06_Runtime/Runtime_Architecture.md §4`](../../06_Runtime/Runtime_Architecture.md) — Context Construction Layer
- [`07_Engineering/Repository_Architecture.md §7`](../../07_Engineering/Repository_Architecture.md) — Package Dependency Boundaries
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

`@aria/context-builder` is the pure state assembler package responsible for gathering all components of the active runtime environment (Identity, Emergent Preference, active Emotion states, Performance and Conversation decisions, system metadata, and overrides) and compiling them into a single, unified `ModelContext` blueprint.

It acts as the final boundary before prompt translation, keeping context data completely decoupled from LLM prompt configurations.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Assembling disparate runtime state snapshots | ✅ `@aria/context-builder` |
| Deep freezing nested arrays and configs | ✅ `@aria/context-builder` |
| Ensuring deterministic execution | ✅ `@aria/context-builder` |
| Compiling data into raw string prompts | ❌ Conversation System Prompt Compiler |
| Calling AI models | ❌ Host Application / LLM Engine |
| Synthesizing audio | ❌ Voice System |

---

## Design Principles & Concepts

### Model-Independent Contexts
The builder compiles raw state data objects into a structured context, containing zero prompt directives or text-generation templates. This design keeps the context completely independent of the LLM chosen, allowing the same context object to drive different LLM systems (e.g. Gemini, local models) without changing the state logic.

### Deep Immutability
To prevent upstream prompt compilation steps or dashboard services from accidentally mutating the engine states, the builder uses recursive freezing. Nested arrays (like `forbiddenWords` or `activeGoals`) are copied into new array instances and frozen individually, guaranteeing that any write attempt throws a `TypeError`.

### Assembly Pipeline Speed
The builder is optimized to compile the complete structure in under **0.05ms**, ensuring it does not interfere with the runtime's 60FPS tick target.

---

## Public API

### `ContextBuilder`

```ts
import { ContextBuilder } from '@aria/context-builder';

const builder = new ContextBuilder();

const input = {
  characterIdentity: characterCore.getIdentity(),
  emergentIdentity: characterCore.getEmergentIdentity(),
  characterState: characterCore.getState(),
  performanceDecision: performanceDecision,
  conversationDecision: conversationDecision,
  creatorOverrides: {
    safetyLevel: 'standard',
    forbiddenWords: ['spammer'],
    dynamicDirectives: ['keep Hinglish blend high']
  },
  runtimeMetadata: {
    version: '1.0.0',
    systemStatus: 'ok',
    elapsedMs: 60000,
    tickCount: 120
  },
  speechStyle: {
    primaryLanguage: 'hinglish',
    allowedDialects: ['Mumbai slang']
  }
};

// Returns a deeply frozen Readonly<ModelContext>
const modelContext = builder.assembleContext(input);

console.log(modelContext.characterIdentity.fullName); // 'Aria Perform'
console.log(modelContext.performanceDecision.intent.intentType); // 'Teasing'
```

---

## Running Tests

```bash
pnpm --filter @aria/context-builder test
```
