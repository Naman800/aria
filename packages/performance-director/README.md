# @aria/performance-director

**Implements:**
- [`06_Runtime/Animation_System.md`](../../06_Runtime/Animation_System.md) — Performance Director & Animation System
- [`06_Runtime/Runtime_Architecture.md`](../../06_Runtime/Runtime_Architecture.md) — Architecture Flow
- [`01_Character/Character_Bible.md`](../../01_Character/Character_Bible.md) — Relationship & Boundary Rules
- [`07_Engineering/Repository_Architecture.md §7`](../../07_Engineering/Repository_Architecture.md) — Package Dependency Boundaries
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

`@aria/performance-director` is the pure, deterministic decision engine responsible for deciding Aria's next high-level performance act.

It consumes snapshots of the character's state, active emotional vectors, focus attention fatigue, and recent history metadata, and outputs structured performance intents to drive animation timing and speech tone.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Transforming active character states into High-Level acting intents | ✅ `@aria/performance-director` |
| Resolving conflicts between competing matching rules | ✅ `@aria/performance-director` |
| Exposing performance decision records for debugging tools | ✅ `@aria/performance-director` |
| Preventing repetitive intents (History decay) | ✅ `@aria/performance-director` |
| Generating dialogue text/responses | ❌ Conversation System |
| Calculating Live2D blendshape meshes and parameters | ❌ Animation System |
| Ticking active timestamps | ❌ Host Application |

---

## Why the Performance Director is Independent

The Performance Director sits as a pure coordinator module in the dependency topology:
- Consumes `@aria/contracts` interfaces.
- Has **zero** runtime dependencies on rendering systems, Event Bus layers, database engines, or audio systems.
- This decoupling allows the director to remain 100% testable and runnable inside Headless servers, CLI testing harnesses, or Studio config preview panels.

---

## Design Principles & Concepts

### Modular Evaluators
Rather than using a single massive switch statement, the director delegates evaluation to modular `PerformanceEvaluator` instances:
```ts
export interface PerformanceEvaluator {
  readonly name: string;
  readonly priority: number;
  matches(context: PerformanceContext): boolean;
  evaluate(context: PerformanceContext): HighLevelIntent;
}
```
Evaluators are **sorted once** during construction descending by priority, ensuring that matching logic follows a strict order of precedence (e.g. `Farewell` > `Reaction` > `Teasing` > `Conversation`).

### Performance Decisions
The engine returns a comprehensive `PerformanceDecision` object rather than just the intent. This contains execution durations, log outputs of all tested evaluators, and confidence values, making the AI's internal acting choices highly transparent for the Studio dashboard.

### Composable Constraints
Constraints are separated from the evaluators' routing logic to ensure reusability. Examples include:
- `CANNOT_TEASE_NEW_VIEWER`: Prevents teasing intents from being generated for brand-new chatters.
- `PREVENT_REPETITIVE_INTENT`: Counts matching occurrences in the recent `IntentHistoryEntry` list to decay repetitive behaviors (e.g. 3 consecutive Greetings decays into Conversation).

### Intent Lifetimes
Every generated intent defines a target acting `duration` (in ms) and an `interruptible` flag:
- `Thinking`: duration 4000ms, `interruptible: true`.
- `Storytelling`: duration 30000ms, `interruptible: false` (locks focus).

---

## Public API

### `PerformanceDirector`

```ts
import { PerformanceDirector } from '@aria/performance-director';

const director = new PerformanceDirector();

const context = {
  characterState: characterCore.getState(),
  activeViewer: { viewerId: 'user_1', tier: 'regular' },
  idleDurationMs: 0,
  recentHistory: [],
};

// Returns frozen Readonly<PerformanceDecision>
const decision = director.decideIntent(context);

console.log(decision.intent.intentType); // 'Teasing'
console.log(decision.winningEvaluator);   // 'TeasingEvaluator'
```

### Injecting Custom Evaluators
Custom evaluators can be added dynamically during initialization to extend Aria's repertoire:
```ts
const customEvaluator = {
  name: 'SponsorshipAlertEvaluator',
  priority: 95,
  matches: (ctx) => ctx.characterState.streamContext.currentTopic === 'sponsor_read',
  evaluate: (ctx) => ({
    intentType: 'Celebration',
    intensity: 'HIGH',
    reason: 'Sponsor reading cue.',
    confidence: 1.0,
    sourceEvaluator: 'SponsorshipAlertEvaluator',
    generatedAt: Date.now(),
    duration: 5000,
    interruptible: false
  })
};

const director = new PerformanceDirector({
  evaluators: [customEvaluator, ...getDefaultEvaluators()]
});
```

---

## Running Tests

```bash
pnpm --filter @aria/performance-director test
```
