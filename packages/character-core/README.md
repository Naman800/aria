# @aria/character-core

**Implements:**
- [`01_Character/Character_Bible.md`](../../01_Character/Character_Bible.md) — Character Bible
- [`01_Character/Personality.md`](../../01_Character/Personality.md) — Stable Personality Direction
- [`06_Runtime/Runtime_Architecture.md §2`](../../06_Runtime/Runtime_Architecture.md) — Character Core Module
- [`06_Runtime/Animation_System.md §3`](../../06_Runtime/Animation_System.md) — Performance Intent Library
- [`07_Engineering/Repository_Architecture.md §7`](../../07_Engineering/Repository_Architecture.md) — Package Dependency Boundaries
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

`@aria/character-core` is the **pure, in-memory domain model representing the live state of Aria** in the runtime container.

It serves as the single source of truth for Aria's identity profile, emergent tastes, active focus targets, performance state, active stream context, and current emotional values.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Storing immutable character identity profiles | ✅ `@aria/character-core` |
| Accumulating dynamically discovered preferences (Emergent Identity) | ✅ `@aria/character-core` |
| Modeling active performance acts (`Thinking`, `Speaking`, `Idle`) | ✅ `@aria/character-core` |
| Modeling active attention targets (`chat`, `game`, `internal`, `creator`) | ✅ `@aria/character-core` |
| Syncing emotional value snaps (Valence/Arousal) | ✅ `@aria/character-core` |
| Tracking active stream contexts and goals | ✅ `@aria/character-core` |
| Running LLM model inference prompts | ❌ Character Core AI Engine |
| Saving viewer familiarity lists to database | ❌ Host Application |
| Triggering Live2D parameter changes | ❌ Performance Director / Animation System |

---

## Design Principles

### Single Source of Truth
The Character Core is the active cognitive model of the VTuber. All modules (Perception, Attention, Memory, Performance Director) query the Character Core to inspect the current state of Aria.

### Pure Domain Model (Zero Side Effects)
The package has **zero external I/O dependency**. It does not perform file reads, network calls, database queries, or event bus emissions. This guarantees that:
1. **Ultra-fast execution** (<0.01ms updates).
2. **Deterministic execution**: A given sequence of mutator operations will always yield identical states.
3. **High testability**: Core states can be tested thoroughly without mocking processes, clocks, or file structures.

### Immutability
All state queries (`getState()`, `getEmergentIdentity()`) return deeply frozen `Readonly` objects using `Object.freeze()`. This prevents any consumer subsystem from accidentally modifying Aria's internal state variables, ensuring that state changes only proceed through the Core's explicit mutator methods.

---

## Public API

### `CharacterCore`

```ts
import { CharacterCore } from '@aria/character-core';

const core = new CharacterCore(
  {
    fullName: 'Aria Perform',
    stageName: 'Aria',
    age: 'Early 20s',
    culture: 'Indian-Global',
    languages: ['English', 'Hindi', 'Hinglish'],
    values: ['Respect Viewers', 'Entertainment First'],
    longTermDreams: ['Build cozy community']
  },
  {
    favoriteGames: [],
    favoriteGenres: [],
    favoriteCreators: [],
    catchphrases: ['Kya baat kar rahe ho?'],
    emojis: ['✨'],
    streamRituals: []
  },
  'just_chatting' // Initial stream format
);
```

### State Inspection
```ts
const state = core.getState();
console.log(state.performanceState); // 'idle'
console.log(state.focusTarget);      // 'internal'
console.log(state.emotion.currentEmotion); // 'neutral'
```

### State Mutations
State updates are executed synchronously by the host runtime:
```ts
// Update Performance State when speaking starts
core.updatePerformanceState('speaking');

// Update Active Attention focus
core.updateAttention('chat', 0.4); // Focus on chat, 0.4 fatigue

// Sync values from Emotion Engine
core.updateEmotion(emotionEngine.getCurrentState());

// Track viewer familiarity tier changes
core.setViewerTier('viewer_123', 'regular');
```

---

## Running Tests

```bash
pnpm --filter @aria/character-core test
```
