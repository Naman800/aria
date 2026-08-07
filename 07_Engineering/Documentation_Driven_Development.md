# Documentation-Driven Development (DDD)

**Purpose**: Establish the mandatory engineering workflow guaranteeing all future implementations remain faithful to Aria's design specifications.
**Scope**: Development workflow, documentation discovery, conflict resolution, and traceability.
**Dependencies**: 07_Engineering/Repository_Architecture.md
**Current Status**: 🟢 Frozen (High-Level)

---

## 1. Core Philosophy

In the Aria project, the Markdown documentation is the absolute, highest authority.
*   **Code exists to implement documentation.**
*   **Documentation does not exist to explain code.**

If the implementation and the documentation disagree, the implementation is automatically considered incorrect until reviewed by the Creator.

---

## 2. Development Workflow

Every single implementation task must follow this exact sequential workflow. It must never be skipped.

1.  **Identify** the feature being implemented.
2.  **Locate** every relevant Markdown document in the repository.
3.  **Read** all referenced documentation completely.
4.  **Summarize** the implementation requirements based purely on the text.
5.  **Identify** any conflicting specifications.
6.  **Report** conflicts instead of making assumptions.
7.  **Design** the module (interfaces, events, boundaries).
8.  **Explain** the implementation plan to the Creator.
9.  **Implement** the code upon approval.
10. **Test** the implementation against the documented behavior.
11. **Update** documentation only if an intentional design decision has been explicitly approved.

---

## 3. Documentation Discovery

Before writing a single line of code, the implementation agent must explicitly map out and consume all relevant dependencies. 

*Examples of Discovery Paths:*
*   **Conversation Package**: `Character_Bible.md` → `Conversation_System.md` → `Runtime_Architecture.md`
*   **Memory Package**: `Memory_System.md` → `Reflection_Engine.md` → `Character_Bible.md`
*   **Performance Director**: `Animation_System.md` → `Emotion_System.md` → `Runtime_Architecture.md`
*   **Event Bus**: `Runtime_Architecture.md` → `Repository_Architecture.md`

The implementation must always rely on the *complete specification* rather than relying on memory or generalized assumptions about AI VTubers.

---

## 4. Conflict Resolution

If two documents contradict each other (e.g., the Animation System requires a variable that the Emotion System forbids):
*   **Do NOT guess.**
*   **Do NOT silently choose one.**

Instead:
1.  Halt implementation.
2.  Report the conflict to the Creator.
3.  Explain both interpretations and their architectural impact.
4.  Request a definitive design decision.
5.  Only continue coding after the conflict is resolved.

---

## 5. Package Documentation

Every package in the `packages/` directory must contain its own `README.md`.
This README must strictly include:
*   **Purpose**: What this package does.
*   **Responsibilities**: What it is responsible for.
*   **Implemented Documents**: Links to the specific Markdown design files it realizes.
*   **Published Events**: What it broadcasts to the Event Bus.
*   **Consumed Events**: What it listens for.
*   **Dependencies**: Which other packages it imports.
*   **Public API**: The interface contract.
*   **Version**: Semantic version tracking.
*   **Known Limitations**: Any deviations or missing features.
*   **Future Expansion**: Where this package is heading.

---

## 6. Traceability

Every implementation should be traceable back to its originating documentation. This creates a permanent mapping between design and code.
*Example from a `packages/conversation/README.md`:*
> **Implements:**
> *   `01_Character/Character_Bible.md` (v1.0)
> *   `05_AI/Conversation_System.md` (v1.2)
> *   `06_Runtime/Runtime_Architecture.md` (v1.0)

---

## 7. Design Before Code

Implementation agents must never begin writing functional code immediately upon receiving a prompt.
Before writing code, they must provide the Creator with:
1.  A summary of relevant documentation.
2.  The implementation plan (data structures, event hooks).
3.  Potential risks or edge cases.
4.  Affected neighboring packages.
5.  The testing strategy.

Only after receiving explicit approval should the implementation begin.

---

## 8. No Invented Behaviour

Implementation must **never** invent:
*   Character traits
*   Conversation style
*   Emotion rules
*   Memory behavior
*   Performance behavior
*   Creator workflows
*   Architecture

If the documentation does not explicitly specify behavior for an edge case, the implementation should stop and request clarification. Do not "fill in the blanks" with generic AI assumptions.

---

## 9. Documentation Changes

Implementation tasks should never rewrite core design documentation automatically.
*   **Implementation follows documentation. It does not redefine it.**
*   Only an explicit design-review task (like revising the Character Bible) may modify frozen documentation.

---

## 10. Testing Against Documentation

Testing must verify software correctness *and* behavioral correctness simultaneously.
*   *Does the Conversation package match the Character Bible's tone constraints?*
*   *Does the Performance module correctly map fallbacks according to the Capability Map?*
*   *Does the Memory package follow the Reflection Engine's rules on forgetting?*
*   *Does the Runtime strictly follow the decoupling rules in Repository Architecture?*

Behavior must be validated against the documentation, never against subjective expectations.

---

## 11. Permanent Engineering Rules

1.  **Documentation defines behavior.**
2.  **Code implements documentation.**
3.  **Never invent behavior.**
4.  **Read before coding.**
5.  **Report conflicts.**
6.  **Trace every implementation.**
7.  **Keep documentation and code synchronized.**
8.  **Design first.**
9.  **Implement second.**
10. **Review third.**
