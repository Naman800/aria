/**
 * Stream event payload definitions.
 *
 * Stream events represent transitions in the broadcast itself—OBS scene
 * changes, stream start/stop, raid notifications, and follower alerts.
 * Implements: 06_Runtime/Runtime_Architecture.md §6 (Stream Events)
 */
export interface StreamStartedPayload {
    /** The planned stream title. */
    title: string;
    /** ISO timestamp when the stream went live. */
    startedAt: string;
}
export interface StreamEndedPayload {
    /** ISO timestamp when the stream ended. */
    endedAt: string;
    /** Total duration in seconds. */
    durationSeconds: number;
}
export interface StreamSceneChangedPayload {
    /** The OBS scene name being transitioned away from. */
    previousScene: string;
    /** The OBS scene name now active. */
    currentScene: string;
}
export interface StreamRaidPayload {
    /** Display name of the raiding channel. */
    raiderName: string;
    /** Number of viewers in the raid party. */
    viewerCount: number;
    platform: 'twitch' | 'youtube' | 'unknown';
}
export interface StreamFollowerAlertPayload {
    viewerName: string;
}
