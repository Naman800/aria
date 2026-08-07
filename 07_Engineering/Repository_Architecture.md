# Repository & Project Architecture

**Purpose**: The definitive engineering foundation mapping out repository structure, package organization, dependency rules, and development philosophy for the Aria ecosystem.
**Scope**: High-level software architecture, product separation, and coding standards.
**Dependencies**: 06_Runtime/Runtime_Architecture.md
**Current Status**: 🟢 Frozen (High-Level)

---

## 1. Engineering Philosophy

Aria is not a single application; Aria is an ecosystem. 

The project must prioritize scalability, maintainability, modularity, and developer experience. Every module must have a clearly defined responsibility and be completely replaceable without cascading effects on the rest of the system. The architecture must support the integration of entirely new capabilities (e.g., swapping a 2D renderer for a 3D renderer, or swapping AI providers) years down the line without requiring a major rewrite. We are building a platform for the long term.

---

## 2. Product Separation

The Aria ecosystem is strictly divided into distinct top-level products:

*   **Aria Runtime**: The headless, real-time performance application. Operates strictly during livestreams.
*   **Aria Studio**: The browser-based Creator dashboard. Completely isolated from the Runtime.
*   **Shared Packages**: Highly decoupled libraries providing core logic (Memory, Conversation, Emotion) to both Runtime and Studio.
*   **Documentation**: The Markdown specification files acting as the ultimate source of truth.
*   **Assets**: Models, audio, graphics, and static files.
*   **Tools**: Internal developer utilities and deployment scripts.

---

## 3. Repository Structure

To support this ecosystem, a scalable monorepo structure is utilized:

```text
aria-project/
├── apps/
│   ├── aria-runtime/      # The live streaming performer application
│   └── aria-studio/       # The creator management dashboard
├── packages/              # Decoupled, single-responsibility modules
│   ├── core/
│   ├── conversation/
│   ├── emotion/
│   ├── memory/
│   └── ...
├── docs/                  # The Markdown design and architecture specifications
├── configs/               # Project-wide configuration schemas
├── assets/                # Live2D models, audio, and visual assets
├── tools/                 # Dev scripts, build tools, migration utilities
├── scripts/               # CI/CD and automation scripts
├── tests/                 # End-to-end integration tests spanning multiple packages
└── .github/               # Workflows and repository automation
```

---

## 4. Runtime Architecture

The **Aria Runtime** is extremely lightweight, prioritizing speed and real-time responsiveness. It contains only the systems strictly required to perform live.
*   **Responsibilities**: Loading Aria's active identity, rendering the Live2D model, running the Event Bus, executing the Character Core, Voice Runtime, Animation Runtime, Perception inputs, and streaming platform integrations.
*   **Constraint**: The Runtime has no UI dashboard. It must gracefully shut down on command.

---

## 5. Aria Studio

**Aria Studio** is the browser-based mission control for the Creator. 
*   **Independence**: Launching Aria Runtime never launches Studio. Launching Studio never launches the Runtime. They are completely decoupled.
*   **Responsibilities**: Project Settings, Knowledge Management, Character Editing, Performance Review, Reflection Sessions, Content Planning, Analytics, Model Management, Configuration, Plugin Management, and Documentation browsing.
*   **Benefit**: This strict separation ensures the heavy UI overhead of Studio never impacts the critical latency required by the live streaming Runtime.

---

## 6. Shared Packages

The `packages/` directory holds reusable, single-responsibility modules. 
*   **Core Logic**: Event System, Character Core, Conversation, Emotion, Memory, Performance.
*   **Integrations**: Voice, Animation, Browser, Platform.
*   **Studio Logic**: Creator Brain, Content Intelligence, Analytics.
*   **Foundations**: Utilities, Shared Types, Configuration.

Every package does exactly one thing. The Conversation package doesn't know how to render a Live2D model; the Animation package doesn't know how to parse chat slang. 

---

## 7. Dependency Rules

To prevent spaghetti architecture, dependency flow is heavily restricted:
1.  **Packages do NOT depend on apps**: No package in `packages/` can import from `apps/aria-runtime` or `apps/aria-studio`.
2.  **Apps depend on Packages**: Runtime and Studio compose their behavior by importing shared packages.
3.  **No Circular Dependencies**: Package A cannot depend on Package B if Package B depends on Package A.
4.  **Interface Contracts**: Packages communicate through explicit, versioned interfaces, ensuring hidden coupling never occurs.

---

## 8. Event System Philosophy

The architecture relies on a highly decoupled **Event Bus** (as outlined in the Runtime Architecture). 
*   **No Direct Calls**: Module A does not call a function on Module B. Module A emits an event (`Chat_Received`), and Module B reacts to it.
*   **Scalability**: This allows new modules to be hot-plugged into the system. If we add an "Analytics Tracker" in three years, it simply subscribes to existing events without requiring a single line of code change in the core modules.
*   **Responsiveness**: Asynchronous event handling ensures that heavy AI processing never blocks the Live2D render thread.

---

## 9. Configuration Strategy

Configuration is never hardcoded. It is divided logically:
*   **Project Config**: Core repository settings.
*   **Creator Preferences**: Stream schedules, UI layouts in Studio.
*   **Runtime Config**: Which model to load, which voice profile to use today.
*   **Model Config**: Capability profiles mapping Live2D blendshapes.
*   **Platform Credentials**: Highly sensitive API keys (kept strictly local/secure).
*   **Environment Config**: Dev vs Prod toggles.

---

## 10. Asset Organization

Assets are segregated from logic to allow Aria to swap "bodies" flawlessly.
*   **Structure**: Live2D Models, Expressions, Motions, Voice Assets, Music, Sound Effects, Images, Brand Assets, and Overlays all live in standardized directories.
*   **Flexibility**: The Runtime loads assets dynamically based on the Configuration. This guarantees that transitioning Aria from a 2D model to a 3D VRM model in the future requires no core logic changes, just a new asset folder and config update.

---

## 11. Documentation Integration

The Markdown documentation (`docs/`) is the highest-level specification of the system. 
Implementation must *always* reference documentation rather than redefining behavior. Every major code module must include a `README.md` that explicitly links to the specific Markdown design document it implements (e.g., "This package implements `05_AI/Memory_System.md`"). This ensures the codebase never drifts away from the conceptual philosophy.

---

## 12. Coding Standards

Philosophy over language syntax:
*   **Small, focused modules**: Files should be easy to read in one sitting.
*   **Clear naming**: Variables and functions must be descriptive, not clever.
*   **Single responsibility**: One class/function does one thing.
*   **Composition over inheritance**: Build flexible behaviors by combining small pieces.
*   **Minimal global state**: Avoid unpredictable side effects.
*   **Deterministic behavior**: Code must do the exact same thing given the same inputs.
*   **Readable over clever**: If it takes ten minutes to understand a one-liner, rewrite it.
*   **Testability first**: Code must be architected in a way that allows easy simulation.
*   **Consistency**: Follow the project standard, even if it contradicts a personal preference.

---

## 13. Testing Philosophy

Aria requires testing both software correctness and behavioral consistency:
*   **Unit Testing**: Verifying individual functions in isolation.
*   **Integration Testing**: Ensuring the Event Bus passes data correctly between packages.
*   **Runtime Testing**: Booting the engine in headless mode to check for memory leaks.
*   **Behavior Verification / Simulation**: Passing fake "chat logs" into the Conversation System to ensure Aria responds according to the Character Bible.

---

## 14. Plugin Architecture

The architecture is built for infinite expansion via plugins.
Because the system relies on the Event Bus and strict interfaces, future developers can inject:
*   New AI models (swapping LLM providers).
*   New streaming platforms (adding TikTok Live support).
*   New voice synthesizers.
*   New memory database providers.
The core runtime treats all of these as generic plugins adhering to standard contracts.

---

## 15. Performance Philosophy

The Aria Runtime exists to perform. The audience must never notice internal processing delays.
*   **Low Latency**: Time-to-audio must be minimized.
*   **Smooth Animation**: The render thread must hit 60 FPS minimum, completely unblocked by AI processing.
*   **Graceful Degradation**: If an AI model times out, the system falls back to generic filler dialogue or idle animations without crashing.
*   **Minimal Memory Usage**: Garbage collection and asset loading must be rigorously managed to survive 8-hour streams.

---

## 16. Security Philosophy

*   **API Credential Protection**: Tokens and keys are isolated and never exposed in the UI.
*   **Creator / Viewer Separation**: Aria Studio requires explicit authentication and is firewalled from the Runtime.
*   **Sandboxing**: Untrusted integrations (like third-party chat plugins) must run in isolated contexts with restricted file access.
*   **Viewer Privacy**: Chat data passed to the AI must be sanitized to protect PII.

---

## 17. Future Expansion

The monorepo architecture is explicitly designed to handle future scaling, including:
*   Supporting 3D avatars, VR, and Motion Capture via new Animation plugins.
*   Multi-language broadcasting via localized Voice plugins.
*   Team collaboration features within Aria Studio for human editors and moderators.
*   Cloud service deployment for massive multi-agent scaling.

---

## 18. Permanent Engineering Principles

1.  **Runtime is for performing.**
2.  **Studio is for creating.**
3.  **Packages have one responsibility.**
4.  **Documentation defines behavior.**
5.  **Modules communicate through events.**
6.  **Everything should be replaceable.**
7.  **Performance is a feature.**
8.  **Simplicity scales.**
9.  **Build for years, not weeks.**
