# @aria/llm-gateway

**Implements:**
- [`06_Runtime/Runtime_Architecture.md §4`](../../06_Runtime/Runtime_Architecture.md) — Inference Loop
- [`05_AI/AI_Philosophy.md`](../../05_AI/AI_Philosophy.md) — AI Philosophy Directives
- [`01_Character/Speech_Style.md`](../../01_Character/Speech_Style.md) — Linguistic Blending constraints
- [`07_Engineering/Repository_Architecture.md §7`](../../07_Engineering/Repository_Architecture.md) — Package Dependency Boundaries
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)

---

## Purpose

`@aria/llm-gateway` is the pure, deterministic inference translation package.

It is responsible for:
1.  **Prompt Compiling**: Transforming the unified `ModelContext` structured state container into provider-agnostic system instructions and message payloads.
2.  **Provider Routing**: Managing pluggable model connection adapters (implementing `ILLMProvider`) and executing request completions.
3.  **Response Normalizing**: Formatting disparate vendor completion outputs into a unified, deeply frozen `AIResponse` container.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Converting ModelContext snapshots into message payload arrays | ✅ `@aria/llm-gateway` |
| Routing execution requests to the active provider | ✅ `@aria/llm-gateway` |
| Enforcing request timeout thresholds and error logging | ✅ `@aria/llm-gateway` |
| Deciding personality traits | ❌ Character Core |
| Formulating active conversation goals | ❌ Conversation Director |
| Synthesizing voice parameters | ❌ Voice System |

---

## Design Principles & Concepts

### Provider Abstraction (`ILLMProvider`)
The gateway relies on pluggable adapters for vendor abstraction:
```ts
export interface ILLMProvider {
  readonly providerName: string;
  compile(request: ModelRequest): PromptCompilationResult;
  generate(request: ModelRequest, compiled: PromptCompilationResult): Promise<GatewayResult>;
  health(): Promise<boolean>;
  shutdown(): Promise<void>;
}
```
This isolates provider-specific logic (Gemini APIs, OpenAI Client adapters) into individual classes. New model providers can be registered during construction without editing core execution code.

### Prompt Compiler Layout
The `PromptCompiler` translates context fields deterministically into structural instruction strings:
- **System Instructions**:
  - *Identity*: Stage name, values, culture, and dreams.
  - *Speech style*: Primary language (Hinglish), Bombay dialect directives, and forbidden words.
  - *Goals*: Plan objective, conversational strategies, tone guidelines, and expected pacing.
  - *Safety controls*: safety levels and creator override directions.
  - *Emotion coordinates*: valence/arousal values and emotional intensity levels.
- **User messages**: Inject active stream context details (format, duration, ticks, focus targets).

### Timeout Race Integration
To prevent execution loops from stalling on slow API calls, the gateway races provider execution promises against a `setTimeout` timer defined by the request configuration's `timeoutMs` parameter.

---

## Public API

### `LLMGateway`

```ts
import { LLMGateway, MockProvider } from '@aria/llm-gateway';

const gateway = new LLMGateway({
  providers: [new MockProvider()] // registers Mock adapter
});

const request = {
  context: modelContextSnapshot,
  gatewayConfig: {
    provider: 'mock',
    timeoutMs: 5000,
    maxRetries: 3
  },
  modelConfig: {
    modelName: 'mock-model',
    temperature: 0.7,
    maxTokens: 100
  }
};

const result = await gateway.executeRequest(request);

if (result.error) {
  console.error("Gateway error:", result.error);
} else {
  console.log(result.response.text); // completion text
  console.log(result.response.usage.totalTokens); // tokens count
}
```

---

## Running Tests

```bash
pnpm --filter @aria/llm-gateway test
```
