# @aria/config

**Implements:**
- [`07_Engineering/Repository_Architecture.md §9`](../../07_Engineering/Repository_Architecture.md) — Configuration Strategy
- [`07_Engineering/Documentation_Driven_Development.md`](../../07_Engineering/Documentation_Driven_Development.md)
- [`06_Runtime/Runtime_Architecture.md §4`](../../06_Runtime/Runtime_Architecture.md) — Runtime Lifecycle

---

## Purpose

`@aria/config` is the **single source of truth for configuration schemas, validation, and typed defaults** across the entire Aria ecosystem.

It does **not** load configuration from any external source. Applications own that responsibility.

---

## Responsibilities

| Responsibility | Owner |
|---|---|
| Defining configuration schemas | ✅ `@aria/config` |
| Validating raw configuration objects | ✅ `@aria/config` |
| Applying default values | ✅ `@aria/config` |
| Returning immutable, typed configuration | ✅ `@aria/config` |
| Producing descriptive validation errors | ✅ `@aria/config` |
| Reading `.env` files | ❌ Host application |
| Reading `process.env` | ❌ Host application |
| Reading JSON / YAML / TOML files | ❌ Host application |
| Application startup | ❌ Host application |
| Hot reload / file watching | ❌ Never |

---

## Why This Package Does Not Load Environment Variables

The `@aria/config` package follows the **Single Responsibility Principle** documented in [`Repository_Architecture.md §12`](../../07_Engineering/Repository_Architecture.md).

Loading environment variables is the concern of the *host application*, not the configuration library. This separation provides three benefits:

1. **Testability** — tests can pass any plain object as `raw`; no process.env mocking required.
2. **Flexibility** — apps can load config from `.env`, JSON files, CLI flags, Kubernetes Secrets, or hardcoded test fixtures. The package handles all of them identically.
3. **Portability** — the package runs in any JavaScript runtime (Node.js, Deno, browser) without needing file-system or process access.

---

## Configuration Domains

Six domains are defined in [`Repository_Architecture.md §9`](../../07_Engineering/Repository_Architecture.md):

| Domain | Schema | Description |
|---|---|---|
| **Project** | `projectConfigSchema` | Core project metadata (name, version) |
| **Creator Preferences** | `creatorPreferencesConfigSchema` | Timezone, language, stream duration |
| **Runtime** | `runtimeConfigSchema` | Model path, voice profile, FPS, headless mode |
| **Model** | `modelConfigSchema` | Live2D capabilities, expressions, blendshapes |
| **Platform Credentials** | `platformCredentialsConfigSchema` | API keys (Twitch, YouTube, ElevenLabs, LLM) |
| **Environment** | `environmentConfigSchema` | `nodeEnv`, debug mode, mock data flag |

---

## Configuration Flow

```
External Source           (owned by the host application)
(.env, JSON, CLI, Secrets)
          ↓
    raw: unknown          (passed to createConfig)
          ↓
    @aria/config
    ├── validate()        → ValidationResult (issues with paths & severity)
    ├── applyDefaults()   → fills in optional fields
    └── Object.freeze()   → immutable typed config
          ↓
    Readonly<T>           (passed to subsystems via dependency injection)
```

---

## Public API

### `createConfig<T>(options): Readonly<T>`

The primary factory. Validates raw input, applies defaults, and returns a **frozen** typed configuration object.

```ts
import { createConfig, runtimeConfigSchema } from '@aria/config';

const raw = {
  modelPath: process.env.MODEL_PATH,
  voiceProfile: process.env.VOICE_PROFILE,
};

// Throws ConfigValidationError if required fields are missing (strict mode, default)
const config = createConfig({ schema: runtimeConfigSchema, raw });

// config is Readonly<RuntimeConfig> — mutations throw TypeError at runtime
```

### `validateConfig<T>(schema, raw): ValidationResult`

Low-level, **non-throwing** validation utility. Useful when you want to inspect issues before deciding to throw.

```ts
import { validateConfig, runtimeConfigSchema, describeValidationResult } from '@aria/config';

const result = validateConfig(runtimeConfigSchema, raw);
if (!result.valid) {
  logger.error(describeValidationResult(result));
}
```

### `describeValidationResult(result): string`

Formats a `ValidationResult` into human-readable lines for logging.

### Schemas

```ts
import {
  runtimeConfigSchema,
  modelConfigSchema,
  environmentConfigSchema,
  creatorPreferencesConfigSchema,
  platformCredentialsConfigSchema,
  projectConfigSchema,
} from '@aria/config';
```

### Custom Schemas

You can implement the `ConfigSchema<T>` interface to define your own domain:

```ts
import { ConfigSchema, createConfig } from '@aria/config';

interface MyConfig { featureFlag: boolean; timeout: number; }

const mySchema: ConfigSchema<MyConfig> = {
  name: 'MyConfig',
  defaults: { featureFlag: false, timeout: 5000 },
  validate(raw) { /* ... */ return { valid: true, issues: [] }; },
  applyDefaults(partial) { return { featureFlag: false, timeout: 5000, ...partial }; },
};

const config = createConfig({ schema: mySchema, raw: { featureFlag: true } });
```

---

## Usage Examples

### aria-runtime

```ts
// apps/aria-runtime/src/startup.ts
import { createConfig, runtimeConfigSchema, environmentConfigSchema } from '@aria/config';

const runtimeConfig = createConfig({
  schema: runtimeConfigSchema,
  raw: {
    modelPath: process.env.MODEL_PATH,
    voiceProfile: process.env.VOICE_PROFILE,
    targetFps: Number(process.env.TARGET_FPS ?? 60),
  },
});

const envConfig = createConfig({
  schema: environmentConfigSchema,
  raw: { nodeEnv: process.env.NODE_ENV },
});

// Inject configs into subsystems — no global state
const runtime = new AriaRuntime({ runtimeConfig, envConfig });
```

### aria-studio

```ts
// apps/aria-studio/src/startup.ts
import { createConfig, creatorPreferencesConfigSchema } from '@aria/config';

const prefsConfig = createConfig({
  schema: creatorPreferencesConfigSchema,
  raw: await loadPrefsFromJsonFile('./creator-prefs.json'),
});
```

### Testing (no mocking needed)

```ts
import { createConfig, runtimeConfigSchema } from '@aria/config';

const testConfig = createConfig({
  schema: runtimeConfigSchema,
  raw: { modelPath: '/test/model', voiceProfile: 'test-voice' },
});

const system = new SomeSystem({ config: testConfig });
```

---

## Package Boundaries

```
@aria/config              (no dependencies on other Aria packages)
      ↑
apps/aria-runtime         (creates and owns runtime config instances)
apps/aria-studio          (creates and owns studio config instances)
packages/*                (receive Readonly<T> configs via constructor injection)
```

**Rules:**
- `@aria/config` depends on **nothing** in the Aria ecosystem.
- Apps consume `@aria/config` — never the reverse.
- Subsystem packages receive typed config objects via injection — they never import `@aria/config` directly.

---

## Dependencies

| Package | Runtime | Dev |
|---|---|---|
| `typescript` | — | ✅ |
| `vitest` | — | ✅ |
| `tsup` | — | ✅ |

Zero runtime dependencies on any Aria package.

---

## Future Extension Points

The API is designed to accommodate the following without breaking changes:

- **Schema composition** — composing multiple schemas into an aggregate config
- **Config versioning** — schemas can include a `schemaVersion` field for migration support
- **Deep freeze** — `Object.freeze` is currently shallow; a `deepFreeze` utility can be added
- **OpenTelemetry attributes** — config values can be mapped to OTEL span attributes for tracing
- **Config diff** — detecting changes between two config snapshots for hot-reload support

None of these are implemented. The interface accommodates them without modification.

---

## Running Tests

```bash
pnpm --filter @aria/config test
```
