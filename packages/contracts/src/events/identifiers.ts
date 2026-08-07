/**
 * EventNames — The canonical set of event identifier constants.
 *
 * Consumers MUST import event names from here rather than writing
 * literal strings. This eliminates magic strings, enables rename-refactoring,
 * and provides IDE autocomplete across the entire platform.
 *
 * Implements: 07_Engineering/Documentation_Driven_Development.md §8 (No Invented Behaviour)
 */
export const EventNames = {
  // ── System ──────────────────────────────────────────────────────────────
  RUNTIME_STARTED: 'runtime:started',
  RUNTIME_SHUTDOWN: 'runtime:shutdown',
  RUNTIME_HEARTBEAT: 'runtime:heartbeat',
  RUNTIME_ERROR: 'runtime:error',

  // ── Character ────────────────────────────────────────────────────────────
  CHARACTER_INTENT: 'character:intent',
  CHARACTER_EMOTION_CHANGED: 'character:emotion_changed',

  // ── Viewer ───────────────────────────────────────────────────────────────
  VIEWER_CHAT_MESSAGE: 'viewer:chat_message',
  VIEWER_SUPERCHAT: 'viewer:superchat',
  VIEWER_JOIN: 'viewer:join',

  // ── Stream ───────────────────────────────────────────────────────────────
  STREAM_STARTED: 'stream:started',
  STREAM_ENDED: 'stream:ended',
  STREAM_SCENE_CHANGED: 'stream:scene_changed',
  STREAM_RAID: 'stream:raid',
  STREAM_FOLLOWER_ALERT: 'stream:follower_alert',
  STREAM_INTEGRATION_EVENT: 'stream:integration_event',

  // ── Studio ───────────────────────────────────────────────────────────────
  STUDIO_CONFIG_UPDATED: 'studio:config_updated',
  STUDIO_REFLECTION_REQUESTED: 'studio:reflection_requested',
} as const satisfies Record<string, keyof import('./map.js').EventPayloadMap>;
