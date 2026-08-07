# Runtime Architecture

**Purpose**: High-level conceptual architecture of the real-time application driving Aria.
**Scope**: Core loop, module responsibilities, data flow, and event-driven design.
**Dependencies**: 00_Project/Design_Pillars.md
**Current Status**: 🟢 Frozen (High-Level)

---

## 1. Overall System Diagram

Aria operates on a decoupled, event-driven architecture. A singular intelligence (the Character Core) is supported by specialized subsystems, all communicating asynchronously via a central Event Bus.

```mermaid
graph TD
    %% External layer
    subgraph External Inputs
        Stream[Stream/Chat Integrations]
        Web[Web Interaction Layer]
    end

    %% Ingestion layer
    subgraph Ingestion & Filtering
        PS[Perception System]
        Attn[Attention System]
    end

    %% Central Hub
    EventBus(((Event Bus)))

    %% Intelligence layer
    subgraph Core AI
        Core[Character Core]
        Mem[Memory System]
        Emo[Emotion Engine]
        Conv[Conversation Manager]
    end

    %% Execution layer
    subgraph Execution
        Dir[Performance Director]
    end

    %% Presentation layer
    subgraph Output Runtimes
        Voice[Voice Runtime]
        Anim[Animation Runtime]
    end

    %% Data Flow
    Stream --> PS
    Web --> PS
    PS --> Attn
    Attn -- "Prioritized Events" --> EventBus
    EventBus <--> Core
    EventBus <--> Conv
    Core <--> Mem
    Core <--> Emo
    Core -- "High-Level Intent" --> EventBus
    EventBus --> Dir
    Dir --> Voice
    Dir --> Anim
```

---

## 2. Major Modules

To maintain a believable, focused VTuber experience without over-engineering multiple conflicting AI agents, the system is divided into specialized modules with strict responsibility boundaries.

*   **Event Bus**: The central nervous system of the runtime. It handles asynchronous publish/subscribe communication between all modules, ensuring loose coupling.
*   **Perception System**: The sensory layer. It ingests raw external data (Twitch chat, YouTube superchats, on-screen events) and normalizes them into standard internal events.
*   **Attention System**: Sits between the Perception System and the Event Bus (acting as the gatekeeper to the Character Core). Humans cannot consciously process everything; neither should Aria. It prioritizes incoming events, determines what deserves focus, ignores low-value noise, and elevates important events (e.g., donations, moderators, highlighted chat, recurring viewers, rapid spam). It does *not* make decisions—it only decides what enters active focus to reduce overload during busy streams.
*   **Character Core (Central Reasoning System)**: The sole decision-maker. It subscribes to prioritized sensory events, evaluates them against current memory and emotion, and decides *what* to do. It generates high-level "Intent Events" (e.g., "Congratulate enthusiastically"). It is explicitly unburdened from low-level acting choices.
*   **Memory System**: The librarian. Its lifecycle of responsibilities goes far beyond simple storage. It is responsible to: retrieve, update, summarize, compress, forget, and archive memory over time. It maintains short-term conversational context and long-term lore/history.
*   **Emotion Engine**: The state machine of feelings. It tracks Aria's current emotional state, arousal levels, and handles passive emotional decay. It influences the Character Core's decisions and dictates the tone of the Performance Director.
*   **Conversation Manager**: A lightweight, non-AI subsystem that governs the flow of dialogue. It paces conversations, handles interruptions, continues stories, decides whether to pause or finish speaking, manages topic transitions, and prevents Aria from reacting to every single incoming message. It improves natural conversational flow without affecting the central reasoning architecture.
*   **Performance Director**: The choreographer. It behaves like a film director translating intention into a concrete performance. When receiving a high-level intent from the Core (e.g., "Congratulate enthusiastically"), it determines the exact facial expressions, animation timing, body language, eye movement, voice tone, pauses, and synchronization required to sell the emotion.
*   **Voice Runtime**: Handles text-to-speech generation, phonetic timing, and viseme calculation (lip-sync data).
*   **Animation Runtime**: The purely visual layer. It renders the Live2D model, applying physics, lip-sync, and expression toggles dictated by the Performance Director. It contains zero AI logic.
*   **Web Interaction Layer**: Provides controlled interaction with approved web services (YouTube, Twitch, Reddit, Search, streaming automation). **Crucially**, its permissions are intentionally limited to support Aria's role as a streamer. It cannot access private user files, personal applications, or unrestricted operating system resources.

---

## 3. Data Flow

Information moves through the system linearly, from sensory input to choreographed output.

1.  **Input:** A viewer sends a chat message.
2.  **Perception:** The Perception System normalizes the raw payload.
3.  **Filtration:** The Attention System evaluates the message. If it is spam, it is dropped. If it is a superchat or from a recurring viewer, it is elevated and prioritized.
4.  **Routing & Pacing:** The prioritized event is broadcast to the Event Bus. The Conversation Manager evaluates if Aria should speak now or finish her current thought.
5.  **Reasoning:** The Character Core receives the event. It queries the **Memory System** and the **Emotion Engine**.
6.  **Decision:** The Character Core formulates a high-level intent and broadcasts an `IntentEvent`.
7.  **Choreography:** The Performance Director catches the `IntentEvent`. It calculates the exact facial expressions, body language, voice tone, and synchronization.
8.  **Execution:** The Performance Director sends the audio commands to the **Voice Runtime**, and sends expression/timing commands to the **Animation Runtime**.
9.  **Output:** Aria speaks the response while her Live2D model moves in perfect synchronization.

---

## 4. Runtime Lifecycle

The lifecycle ensures Aria is a continuous performer, not a static chatbot waiting for prompts.

*   **Initialization:** The system loads environment configurations, establishes the Event Bus, connects to the Live2D renderer, and pre-warms the Voice and Character Core models. Aria appears on screen in an idle state.
*   **Idle State:** The default state when no immediate external inputs are present. Aria relies on her continuous heartbeat to exhibit life (blinking, breathing, looking around).
*   **Event Processing:** As inputs arrive, they are queued and processed asynchronously. High-priority events (elevated by the Attention System) may interrupt low-priority processing.
*   **Continuous Heartbeat:** A background tick that forces the system to evaluate its state. It triggers emotional decay, idle thoughts, or prompts Aria to initiate a conversation if chat is dead.
*   **Graceful Shutdown:** Triggered by Aria Studio. Aria performs a planned sign-off, the Memory System archives short-term context into long-term storage, and the application safely disconnects from streaming platforms.

---

## 5. Continuous Runtime

Aria must feel alive even when the audience is silent. The "Heartbeat" mechanism achieves this without requiring constant user prompts.

*   **Observing:** Aria can passively notice things (e.g., how long the stream has been running) and comment on them unprompted.
*   **Emotional Decay:** Intense emotions gradually return to a baseline state over time, managed by the Emotion Engine.
*   **Attention Shifts:** If chat is moving too fast, the heartbeat helps Aria shift her focus from individual messages to the general "mood" of the chat, aided by the Attention System.
*   **Background Thinking / Idle Behaviors:** If no events occur for a set duration, the heartbeat triggers an `IdleEvent`. The Character Core may respond by stretching, humming, initiating a new topic, or asking chat a random question to revive engagement.

---

## 6. Event System

Communication between modules happens entirely via the Event Bus.

*   **Viewer Events:** Chat messages, superchats, memberships, and user presence.
*   **Stream Events:** Scene transitions in OBS, stream start/stop, follower alerts, and raid notifications.
*   **Web Interaction Events:** Approved interactions via the Web Interaction Layer (e.g., reacting to a YouTube video loading on screen).
*   **Internal Emotional Events:** The Emotion Engine broadcasting a state change, which alters how the Character Core and Animation Runtime behave.
*   **Timer/Heartbeat Events:** The continuous ticks that drive idle behaviors and state decay.

---

## 7. Design Principles

Every architectural decision aligns with making Aria a believable real-time VTuber.

*   **Single Responsibility:** Each module does exactly one thing. The Animation Runtime doesn't think; the Character Core doesn't render.
*   **Loose Coupling:** Modules communicate exclusively via the Event Bus.
*   **Runtime Independence:** The Aria Runtime is a clean, headless engine that renders to a window. All configuration, dashboarding, and creator controls exist in a completely separate application (Aria Studio).
*   **Event-Driven Communication:** Prioritizes reactivity and asynchronous processing.
*   **Replaceable Components:** Because of loose coupling, the TTS engine or the Memory database can be swapped out in the future without rewriting the Character Core.
*   **No Unnecessary Agents:** To avoid contradictory behavior or extreme latency, there is only one central intelligence (the Character Core) making decisions.

---

## 8. Future Expansion

The decoupled architecture is designed for long-term scalability.

*   **Adding Platforms (YouTube, TikTok):** We only need to write a new adapter for the Perception System.
*   **New AI Models:** Upgrading the Character Core to a newer LLM only requires updating the Character Core module.
*   **OBS Integration:** A new OBS plugin can broadcast scene change events to the Event Bus. Aria can then be programmed to react when the scene changes.
*   **Analytics:** An invisible Analytics Module can subscribe to the Event Bus to log chat velocity, sentiment, and stream duration without interfering with the live runtime performance.
