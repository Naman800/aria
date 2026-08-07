# Performance Director & Animation System

**Purpose**: Conceptual design of the Performance Director and Live2D Capability Mapping system.
**Scope**: Performance translation, fallback mechanics, synchronization, and idle behaviors.
**Dependencies**: 06_Runtime/Runtime_Architecture.md, 05_AI/Emotion_System.md
**Current Status**: 🟢 Frozen (High-Level)

---

## 1. Performance Philosophy

Aria is the performer. The Live2D model is only her body. 

Changing her model, outfitting her in a new costume, or upgrading her to 3D must never change Aria's underlying personality. The system does not ask the model, *"Do you have a smile animation?"* Instead, the system asks, *"How can this specific body best express Aria's current intent to smile?"* 

The performer commands; the body complies to the best of its technical ability.

---

## 2. Layered Performance Architecture

To maintain total separation between Aria's mind and her visual representation, the performance pipeline is strictly layered:

1.  **Conversation**: The Character Core decides *what* to say.
2.  **Emotion**: The Emotion Engine decides *how* Aria feels about what she is saying.
3.  **Performance Intent**: The Character Core outputs a universal, abstract acting cue (e.g., "Playful Teasing").
4.  **Capability Mapper**: Translates the abstract intent into the specific technical requirements of the currently loaded avatar.
5.  **Animation Runtime**: The renderer executes the specific visual parameters.
6.  **Live2D Parameters**: The final mathematical values moving the 2D mesh on screen.

---

## 3. Performance Intent Library

Instead of relying on hardcoded, model-specific expression files (like `.exp3.json`), Aria relies on a universal **Performance Intent Library**. These intents are based on human acting, not software functions.

*   **Active States**: Listening, Reading Chat, Thinking, Silent Thinking, Observing, Waiting.
*   **Conversational Acts**: Storytelling, Explaining, Greeting Viewers, Goodbye.
*   **Emotional Reactions**: Laughing, Giggle, Surprised, Shock, Recovering After Scare, Reaction Build-up.
*   **Personality Displays**: Cute Embarrassment, Playful Teasing, Confident Smile, Focused, Suspicious, Curious, Comforting.
*   **Stream Events**: Community Celebration, Donation Appreciation, Viewer Recognition, Streamer Concentration, Ending Stream.
*   **Energy Levels**: Calm Idle, High Energy, Low Energy.

---

## 4. Live2D Capability Mapping

Because every Live2D rigger builds models differently, Aria uses a **Universal Mapping Layer**. 

When the Performance Director receives the `Playful Teasing` intent:
1.  **Required Behaviors**: It determines this intent requires narrowed eyes, a smirk, a slight head tilt, and a leaning-forward posture.
2.  **Available Parameters**: The Capability Mapper queries the current model's profile to see if it supports forward-leaning and asymmetrical smirking.
3.  **Best Possible Performance**: If the model supports everything, it executes perfectly. If it lacks a forward-lean, it compensates by tilting the head slightly further to maintain the "teasing" vibe.

This ensures Aria's acting dynamically adapts to the physical limitations of her current body.

---

## 5. Capability Profiles

Every body Aria inhabits (Live2D, 3D, etc.) is accompanied by a **Capability Profile**. This profile acts as the model's physical resume. It documents:
*   **Available Expressions**: Standard emotional toggles.
*   **Head/Body Movement**: Range of motion for X, Y, and Z axes.
*   **Eye/Mouth Parameters**: Granularity of lip-sync and gaze tracking.
*   **Physics**: Hair, clothing, and accessory bounce limits.
*   **Idle Motions**: Built-in breathing or swaying cycles.
*   **Special Motions**: Custom animations (e.g., waving a hand, drinking tea).
*   **Limitations**: What the model *cannot* do.
*   **Fallback Animations**: Suggested alternatives for missing parameters.

---

## 6. Expression Philosophy

Expressions are never isolated toggles. Simply turning on a "smile" parameter looks robotic. Believable acting requires layered elements. 

Every Performance Intent is a composite of:
*   **Eyes**: Dilation, squinting, widening.
*   **Eyebrows**: Arching, furrowing, asymmetrical raising.
*   **Mouth**: Smiling, frowning, lip-sync overrides.
*   **Posture**: Head rotation, body lean, shoulder shrugging.
*   **Physics**: Increased blink speed, heavier breathing, hair physics reactivity.
*   **Pacing**: Voice speed and reaction timing.

Combining these layers creates a holistic, organic performance. A "suspicious" intent isn't just narrowed eyes; it's narrowed eyes, a slowed blink rate, a tilted head, and a drop in vocal pitch.

---

## 7. Fallback System

Aria will eventually inhabit models with differing quality levels. The system features graceful fallbacks. 
If the Capability Profile reveals a model lacks specific features (e.g., blush, tears, shock lines), the Performance Director approximates the emotion using available parameters.

*   *If missing "Cry"*: The system slows the blink rate, lowers the head on the Y-axis, reduces body swaying, and lowers vocal pitch.
*   *If missing "Blush" (Embarrassment)*: The system triggers rapid blinking, erratic darting eye movements, and a sudden, jerky head turn away from the camera.
*   *If missing "Special Motion" (Waving)*: The system substitutes a rapid head nod and a wide, sustained smile.

---

## 8. Performance Timing

Perfect synchronization is unnatural. Human acting relies on micro-pauses and cascading reactions.
*   **Reaction Speed**: Surprise happens visually (widened eyes, gasp) a fraction of a second *before* Aria begins speaking. 
*   **Laughter**: A pause, a physical buildup (shoulders rising, head tilting back), followed by the audio.
*   **Eye Contact**: Aria breaks eye contact while "Thinking" or "Storytelling" (looking up or to the side), only snapping back to direct camera eye contact to deliver the punchline or address a specific chatter.
*   **Overlapping**: Expressions smoothly blend into one another using easing curves, rather than snapping abruptly from Happy to Sad.

---

## 9. Continuous Idle Performance

A frozen avatar destroys believability. Aria must always appear alive, even when the stream is completely silent.
The Idle System governs continuous, non-intrusive ambient behavior:
*   **Biological baselines**: Rhythmic breathing, semi-randomized blinking.
*   **Micro-expressions**: Fleeting micro-smiles, slight eyebrow twitches.
*   **Posture shifts**: Periodically shifting her weight or adjusting her posture.
*   **Environmental awareness**: Darting her eyes to "read" the chatbox even when she isn't speaking.
*   **Silence reactions**: If the chat is dead, her idle animation naturally shifts to a "bored" or "thoughtful" posture (e.g., looking at the ceiling, sighing).

---

## 10. Synchronization

From the audience's perspective, Aria must be perceived as a single, unified performer. 
*   **Audio-Visual Lock**: Her phonetic lip-sync (visemes) must perfectly match the TTS audio output with zero perceptible latency.
*   **Physics Momentum**: If her voice volume suddenly spikes (a shout), the Animation Runtime should dynamically inject a burst of physics momentum, causing her hair and accessories to bounce, visually selling the audio impact.
*   **Emotional Cohesion**: The tone of the voice, the semantic meaning of the words, and the visual blendshapes must always be driven by the exact same Emotion Engine state.

---

## 11. Permanent Principles

1.  **Performance supports conversation.** (Animation should never distract from what she is saying).
2.  **Emotion drives acting.** (The visual must match the feeling).
3.  **Expressions are layered.** (A smile is more than just a mouth shape).
4.  **Movement should be purposeful.** (Avoid jittery, meaningless motion).
5.  **Silence still has performance.** (Idle time is an opportunity to act).
6.  **Less is often more.** (Subtlety is more believable than constant, wild flailing).
7.  **The performer always feels alive.** (Never freeze).

---

## 12. Future Expansion

By completely decoupling the Character Core's *intent* from the Live2D *parameters*, the architecture is infinitely expandable. 
Without changing a single line of Aria's personality logic or Conversation System, this architecture can seamlessly support:
*   Brand new Live2D models with entirely different rigging standards.
*   3D Avatars (VRM) for special events.
*   AR/VR integration.
*   External hand tracking or face tracking inputs (allowing a human creator to optionally puppeteer the body while Aria generates the voice).
*   Full motion capture integration.
