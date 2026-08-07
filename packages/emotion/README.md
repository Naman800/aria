# @aria/emotion

**Implements:**
- [`05_AI/Emotion_System.md`](../../05_AI/Emotion_System.md) — Emotion System
- [`01_Character/Personality.md`](../../01_Character/Personality.md) — Stable Personality Direction
- [`01_Character/Emotions.md`](../../01_Character/Emotions.md) — Fluctuating Emotions
- [`07_Engineering/Repository_Architecture.md §7`](../../07_Engineering/Repository_Architecture.md) — Package Dependency Boundaries
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

`@aria/emotion` is the pure, deterministic domain package driving Aria's emotional state machine.

It operates on a continuous Valence/Arousal model, tracks decay momentum, maps coordinates to discrete emotional regions, and decays back to format-specific baselines over time.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Maintaining emotional coordinate states (Valence, Arousal) | ✅ `@aria/emotion` |
| Decrementing coordinates towards baseline on ticking | ✅ `@aria/emotion` |
| Accumulating and decaying decay resistance (Momentum) | ✅ `@aria/emotion` |
| Declaratively defining mapping boundaries (Regions) | ✅ `@aria/emotion` |
| Declaratively defining event modifiers (Triggers) | ✅ `@aria/emotion` |
| Subscribing to Event Bus events (`viewer:superchat`, etc.) | ❌ Host Application |
| Directing facial blendshapes and animation controls | ❌ Performance Director |
| Storing long-term behavioral changes | ❌ Memory System |

---

## Why the Emotion Engine is Independent from the Event Bus

The Emotion Engine follows strict package dependency boundaries:
- **Contracts** (`contracts`) sit at the bottom.
- **Emotion** (`emotion`) sits above contracts.
- **Events** (`events`) sit parallel to emotion.
- **Runtime** (`aria-runtime`) sits at the top and imports both.

If the Emotion Engine directly subscribed to the Event Bus, it would create coupling to the event transport layer. Instead:
1. **API purity**: The engine exposes a clean `processEvent(eventType, payload)` method.
2. **Reusability**: You can run the Emotion Engine in command-line simulation scripts, analytics processors, or studio preview editors without needing to instantiate or mock the Event Bus.
3. **Determinism**: Since time-based changes and triggers are called directly, tests can pass exact mock timestamps (`Date.now()` is not locked in), producing 100% reproducible testing.

---

## Core Concepts

### Valence and Arousal
Aria's emotional model is defined as coordinates on a 2D grid:
- **Valence** (-1.0 to 1.0): Represents how positive (joyful, proud) or negative (frustrated, embarrassed) she feels.
- **Arousal** (-1.0 to 1.0): Represents the energy/intensity of the emotion (low for suspense, high for surprise/excitement).

### Baselines
Aria adapts her emotional baseline coordinates based on the active stream format:
- `just_chatting`: Valence = 0.3, Arousal = 0.0 (Relaxed, optimistic)
- `gaming`: Valence = 0.1, Arousal = 0.2 (Volatile, energetic)
- `serious`: Valence = 0.0, Arousal = -0.2 (Soft-spoken, empathetic)

### Emotion Regions
To map numbers to acting states, `emotionRegions.ts` declares coordinate boundary boxes mapping directly to discrete `EmotionType` and `EmotionIntensity` labels:
- Top-Right (Valence > 0.4, Arousal > 0.4) → `excitement` with `HIGH` intensity.
- Center-Right (Valence 0.2 to 0.7, Arousal 0.2 to 0.6) → `amusement` with `MEDIUM` intensity.
- Neutral Fallback → `neutral` with `LOW` intensity.

### Trigger Profiles
Each event is mapped declaratively to emotional updates inside `emotionTriggers.ts`.
```ts
'viewer:superchat': {
  eventType: 'viewer:superchat',
  deltaValence: 0.3,
  deltaArousal: 0.5,
  momentumModifier: 0.4
}
```

### Momentum
Human emotions do not instantly reset. The engine models **Emotional Momentum** as decay resistance. When intense events fire, they add `momentumModifier`. 
During time ticks, the decay rate is divided by the current momentum value:
$$\text{decay} = \frac{\text{base\_decay} \times \text{deltaMs}}{\text{momentum}}$$
This ensures that after a jump scare or a massive donation, subsequent minor events decay slowly, maintaining realistic emotional continuity.

---

## Runtime Wiring Responsibilities

The host application (`apps/aria-runtime`) is responsible for instantiating the Emotion Engine and coordinating events:

```ts
import { createRuntime } from '@aria/aria-runtime';
import { EmotionEngine } from '@aria/emotion';
import { createEvent } from '@aria/events';
import { EventNames } from '@aria/contracts';

// In apps/aria-runtime setup:
const emotionEngine = new EmotionEngine({ format: 'gaming' });

// Wire triggers
eventBus.on('viewer:superchat', (event) => {
  const previousState = emotionEngine.getCurrentState();
  
  // Feed trigger input
  emotionEngine.processEvent('viewer:superchat', event.payload);
  
  const newState = emotionEngine.getCurrentState();
  if (newState.currentEmotion !== previousState.currentEmotion) {
    // Broadcast transition to Performance Director
    eventBus.emit(createEvent(EventNames.CHARACTER_EMOTION_CHANGED, {
      previousEmotion: previousState.currentEmotion,
      currentEmotion: newState.currentEmotion,
      intensity: newState.arousal // numeric intensity
    }, 'Runtime'));
  }
});

// Wire decay ticks
eventBus.on('runtime:heartbeat', (event) => {
  emotionEngine.tick(event.payload.deltaMs);
});
```

---

## Running Tests

```bash
pnpm --filter @aria/emotion test
```
