/**
 * EventNames — The canonical set of event identifier constants.
 *
 * Consumers MUST import event names from here rather than writing
 * literal strings. This eliminates magic strings, enables rename-refactoring,
 * and provides IDE autocomplete across the entire platform.
 *
 * Implements: 07_Engineering/Documentation_Driven_Development.md §8 (No Invented Behaviour)
 */
export declare const EventNames: {
    readonly RUNTIME_STARTED: "runtime:started";
    readonly RUNTIME_SHUTDOWN: "runtime:shutdown";
    readonly RUNTIME_HEARTBEAT: "runtime:heartbeat";
    readonly RUNTIME_ERROR: "runtime:error";
    readonly CHARACTER_INTENT: "character:intent";
    readonly CHARACTER_EMOTION_CHANGED: "character:emotion_changed";
    readonly VIEWER_CHAT_MESSAGE: "viewer:chat_message";
    readonly VIEWER_SUPERCHAT: "viewer:superchat";
    readonly VIEWER_JOIN: "viewer:join";
    readonly STREAM_STARTED: "stream:started";
    readonly STREAM_ENDED: "stream:ended";
    readonly STREAM_SCENE_CHANGED: "stream:scene_changed";
    readonly STREAM_RAID: "stream:raid";
    readonly STREAM_FOLLOWER_ALERT: "stream:follower_alert";
    readonly STREAM_INTEGRATION_EVENT: "stream:integration_event";
    readonly STUDIO_CONFIG_UPDATED: "studio:config_updated";
    readonly STUDIO_REFLECTION_REQUESTED: "studio:reflection_requested";
};
