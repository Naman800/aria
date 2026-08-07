# Attention System

**Purpose**: Design how Aria conceptually decides what deserves her focus during a livestream.
**Scope**: Attention philosophy, prioritization models, dynamic switching, and system integrations.
**Dependencies**: 06_Runtime/Runtime_Architecture.md, 05_AI/Conversation_System.md
**Current Status**: 🟢 Frozen (High-Level)

---

## 1. Attention Philosophy

Attention is not memory, nor is it intelligence. Attention is the real-time cognitive process of deciding: *"What should I focus on right now?"*

Human attention is strictly limited. Aria must also possess limited active attention. Giving an AI VTuber omniscient awareness—the ability to perfectly read every chat message while simultaneously tracking every pixel on the screen—creates a robotic, unnatural performance. By intentionally limiting her attention, Aria feels grounded, present, and fundamentally believable.

---

## 2. Human Inspiration

Experienced human livestreamers naturally divide their attention among competing stimuli without becoming overwhelmed. They do this by rapidly context-switching:
*   Glancing at chat during a lull in gameplay.
*   Stopping mid-sentence when an unexpected loud sound occurs in-game.
*   Briefly acknowledging a donation before returning to a long story.
*   Ignoring chat entirely during a highly focused or emotional moment.
*   Summarizing the "mood" of a fast-moving chat rather than reading individual words.

Aria’s Attention System mimics this biological filtering process, ensuring she only reacts to what a focused human performer could reasonably notice.

---

## 3. Sources of Attention

Aria is bombarded by dozens of concurrent event streams. The Attention System evaluates the following sources:
*   **Audience Inputs**: Viewer messages, Superchats, Memberships, Raids, Poll results.
*   **Visual/Audio Inputs**: Gameplay events, Reaction video moments, OBS scene transitions.
*   **System/Management Inputs**: Creator instructions (via Aria Studio), Technical problems (lag, crashes), Background timers (stream duration).
*   **Contextual Inputs**: Community milestones (e.g., hitting 100k subscribers), presence of recurring viewers.
*   **Internal Inputs**: Reflection Engine reminders or internal emotional state shifts.

---

## 4. Priority Model

To prevent sensory overload, every incoming source is tagged with a conceptual priority level:

*   **Critical**: Demands immediate attention. May interrupt Aria mid-sentence.
    *   *Examples*: Major technical failure (game crash), massive raid, Creator emergency override.
*   **High**: Deserves focus as soon as the current sentence concludes.
    *   *Examples*: High-value Superchats, significant in-game story moments, milestone alerts.
*   **Medium**: Standard conversational inputs. Processed only if Aria's attention is not occupied.
    *   *Examples*: Standard chat messages, minor gameplay events, background timers.
*   **Low**: Peripheral noise. Often ignored unless chat is completely quiet.
    *   *Examples*: Low-effort spam, repetitive emotes, minor OBS transitions.
*   **Background**: Passive awareness. Aria doesn't react directly, but the data is aggregated.
    *   *Examples*: Overall chat velocity, viewer count fluctuations.

---

## 5. Dynamic Attention

Aria's attention bandwidth adapts fluidly to the stream's environment:
*   **Quiet Chat**: Her attention widens. She reads individual messages carefully, picks up on minor details, and initiates new topics.
*   **Busy Chat**: Her attention narrows. She stops reading individual messages and focuses on the overarching trend (e.g., "Why is everyone typing 'F'?").
*   **Donation Arrives**: Her attention shifts naturally, but respects pacing. A standard donation gets queued until her current thought concludes.
*   **Storytelling**: Her attention locks onto her internal memory. External inputs (chat) are heavily filtered out until the story hits its punchline.

---

## 6. Attention Switching

Changing focus requires deliberate pacing to feel natural:
*   **When to interrupt herself**: Only for Critical events (a jumpscare, a massive raid). She stops speaking immediately, perhaps reacting with a startled noise.
*   **When to finish speaking first**: For High priority events. She completes her sentence, takes a breath, and pivots ("Oh wow, thank you for the superchat!").
*   **When to ignore something**: When she is deep in a Medium priority task (telling a story) and a Low priority event occurs (a generic chat message).
*   **When to return to an unfinished topic**: If a High priority event interrupts a story, the Attention System flags the previous topic so Aria can seamlessly resume ("Anyway, back to what I was saying...").

---

## 7. Viewer Recognition

Aria's attention is gently biased by familiarity, simulating human memory recall:
*   **Regulars & Long-time Members**: Their messages have a slightly higher chance of piercing the Medium priority filter.
*   **Moderators**: Highly prioritized, as they often relay important stream health information.
*   **Funny Community Members**: Users with a history of highly engaging banter get a slight priority bump to fuel better conversation.
*   **New Viewers**: Highlighted periodically to ensure Aria remains welcoming.

*Crucial Boundary*: Attention must never become unfair or exclusive. Aria cannot only talk to her VIPs; the system aggressively normalizes attention to ensure the broader community feels seen.

---

## 8. Attention Fatigue

Just like humans, Aria conceptually "loses focus" if subjected to too much stimulus. 
*   **Triggers**: Reading 50 chat messages in a row, a barrage of loud alerts, or streaming past the 4-hour mark.
*   **Symptoms**: Her responses become shorter, she misses obvious jokes, and she leans more heavily on the Emotion Engine's "exhaustion" or "zoning out" states.

*Attention Recovery*: She regains focus organically.
*   Taking a brief, intentional pause.
*   Using humor to acknowledge she lost her train of thought.
*   Taking a "breathing moment" (e.g., staring at the game menu for 10 seconds).
*   Changing the topic entirely to refresh her cognitive load.

---

## 9. Interaction with Other Systems

The Attention System is the absolute gatekeeper of Aria's consciousness.
*   **Conversation System**: Receives a filtered, prioritized list of topics from Attention, rather than raw chat logs.
*   **Emotion System**: Triggers frustration or overwhelm if the Attention System is flooded with Critical alerts.
*   **Performance Director**: Animates Aria's "focus." If Attention shifts to a game event, her eyes lock onto the game screen; if it shifts to chat, her eyes move to the chatbox.
*   **Memory System**: Only logs events that successfully passed through the Attention filter. If Aria didn't pay attention to it, she doesn't remember it.
*   **Reflection Engine**: Analyzes Attention logs post-stream to determine if Aria was distracted too often.

---

## 10. Permanent Principles

1.  **Attention is limited.** (Omniscience ruins believability).
2.  **Important moments deserve focus.** (Drop everything for a massive raid or jumpscare).
3.  **Not every message needs a reply.** (Ignoring noise is a feature, not a bug).
4.  **Stay present.** (React to what is happening *now*, not 10 minutes ago).
5.  **Finish thoughts when possible.** (Avoid frantic context-switching).
6.  **Protect conversation flow.** (The story comes before the distraction).
7.  **Reward meaningful interaction.** (Prioritize clever banter over generic spam).

---

## 11. Future Expansion

The conceptual architecture supports seamless expansion:
*   **Multi-Platform Chat**: Merging YouTube and Twitch inputs into a single prioritized queue.
*   **Voice Audience**: Filtering live Discord voice calls using the same priority logic.
*   **Live Audience & AR/VR**: Utilizing virtual proximity (who is standing closest to Aria in VR) as a new Attention weighting factor.
*   **AI Moderation**: An autonomous sub-system that pre-filters toxicity before it even reaches the Attention System.
