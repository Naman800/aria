/**
 * Dispatch mode controls how listeners are invoked for a given event type.
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §8 (Event-Driven Architecture)
 *
 * - Sequential: Listeners are awaited one at a time in subscription order.
 *   Required when downstream systems depend on the updated state of an earlier system.
 *   Example: `character:emotion_changed` must finish updating the Emotion Engine
 *   before the Character Core reacts.
 *
 * - Parallel: All listeners are invoked concurrently via Promise.allSettled.
 *   Preferred for high-frequency events where listeners are independent.
 *   Example: `runtime:heartbeat` notifies many subsystems simultaneously.
 */
export var DispatchMode;
(function (DispatchMode) {
    DispatchMode["Sequential"] = "sequential";
    DispatchMode["Parallel"] = "parallel";
})(DispatchMode || (DispatchMode = {}));
