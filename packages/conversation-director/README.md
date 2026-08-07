# @aria/conversation-director

**Implements:**
- [`05_AI/Conversation_System.md`](../../05_AI/Conversation_System.md) — Conversation Architecture
- [`01_Character/Character_Bible.md`](../../01_Character/Character_Bible.md) — Relationship & Boundary Rules
- [`07_Engineering/Repository_Architecture.md §7`](../../07_Engineering/Repository_Architecture.md) — Package Dependency Boundaries
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

`@aria/conversation-director` is the pure, deterministic decision engine responsible for transforming a `PerformanceDecision` into a structured, abstract `ConversationPlan` blueprint.

It maps conversational beats, tone rules, pacing types, Hinglish speech preferences, and expected community outcomes without containing any prompt engineering or dialogue templates.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Mapping visual intents to abstract conversational plans | ✅ `@aria/conversation-director` |
| Setting conversational tone independent of active emotion | ✅ `@aria/conversation-director` |
| Formulating expected outcomes (desire viewer feeling, community effect) | ✅ `@aria/conversation-director` |
| Exposing conversational decision logs for debugging tools | ✅ `@aria/conversation-director` |
| Calling LLM endpoints or executing prompt templates | ❌ Conversation System Prompt Engine |
| Synthesizing speech audios | ❌ Voice System |
| Maintaining active turn counts and topic age in memory | ❌ Character Core |

---

## Design Principles & Concepts

### Abstract Conversation Plans
The Conversation Plan contains **zero dialogue or prompts**. It is a pure instruction blueprint mapping:
- **goal**: Abstract conversational target.
- **strategy**: Execution method.
- **tone**: Conversational posture (`friendly_warm`, `sarcastic_teasing`, `thoughtful_serious`, `hype_energetic`, `neutral_observant`).
- **pacing**: Tempo (`slow`, `moderate`, `fast`, `dramatic_pause`).
- **languageStyle**: Language weights (`english`, `hindi`, `hinglish`).
- **dialogueStructure**: Conversational beat patterns.
- **topicProgression**: Transitional segues list.
- **expectedOutcome**: Metrics mapping desired feelings, community effects, and success criteria.

### Conversation State & Callbacks
The engine consumes a strongly typed `ConversationState` model:
- **Topic Lifecycle**: Tracks active topics and their statuses (`Active`, `Paused`, `Completed`, `Abandoned`).
- **Callbacks**: Tracks pending callbacks to resume unresolved jokes, unanswered questions, or running gags:
```ts
export type CallbackType = 'unresolved_joke' | 'story_callback' | 'unanswered_question' | 'promise' | 'running_gag';
```

### Tone/Emotion Separation
Conversational tone is mapped independently of active emotional arousal. For example, a serious discussion context forces a `thoughtful_serious` plan tone even if the current emotional state has a positive valence (happy).

### InterruptPolicy
The plan describes how the runtime should handle interruptions using the `InterruptPolicy` enum:
- `Never`: Outro or critical events that lock focus.
- `SoftInterrupt`: Regular speech transitions.
- `ImmediateInterrupt`: Dead air silence breaker or emergency alert trigger.
- `Queue`: Postponed reaction cues.
- `Ignore`: Peripheral chatter.

---

## Public API

### `ConversationDirector`

```ts
import { ConversationDirector } from '@aria/conversation-director';

const director = new ConversationDirector();

const context = {
  characterState: characterCore.getState(),
  performanceDecision: performanceDecisionSnapshot,
  conversationState: {
    currentTopic: { id: 'top_1', name: 'horror_boss', status: 'Active', createdAt: 0, updatedAt: 0 },
    topicAge: 1000,
    currentSpeaker: 'Aria',
    silenceDuration: 0,
    conversationPhase: 'growing',
    turnCount: 4
  },
  lastPlan: undefined
};

// Returns frozen Readonly<ConversationDecision>
const decision = director.generateDecision(context);

console.log(decision.plan.tone); // 'sarcastic_teasing'
console.log(decision.selectedStrategy); // 'Tease user playfully...'
```

---

## Running Tests

```bash
pnpm --filter @aria/conversation-director test
```
