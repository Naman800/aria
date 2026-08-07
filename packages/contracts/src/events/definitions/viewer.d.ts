/**
 * Viewer event payload definitions.
 *
 * Viewer events originate from the Perception System after normalising
 * raw platform payloads (Twitch, YouTube, etc.) into a platform-agnostic format.
 * Implements: 06_Runtime/Runtime_Architecture.md §2 (Perception System), §6 (Viewer Events)
 */
/** Supported streaming platforms. Extensible via Plugin Architecture. */
export type Platform = 'twitch' | 'youtube' | 'unknown';
export interface ViewerChatMessagePayload {
    /** The platform-agnostic unique identifier for this viewer. */
    viewerId: string;
    /** Display name of the viewer as shown on the platform. */
    viewerName: string;
    /** The raw message text (already sanitised of PII by the Perception System). */
    message: string;
    /** The originating streaming platform. */
    platform: Platform;
    /** Whether this message was elevated by the Attention System. */
    elevated: boolean;
}
export interface ViewerSuperChatPayload {
    viewerId: string;
    viewerName: string;
    /** Monetary amount in the viewer's local currency. */
    amount: number;
    /** ISO 4217 currency code (e.g. "INR", "USD"). */
    currency: string;
    /** Optional message accompanying the superchat. */
    message?: string;
    platform: Platform;
}
export interface ViewerJoinPayload {
    viewerId: string;
    viewerName: string;
    platform: Platform;
    /** True if this viewer has been seen in a previous stream. */
    isRecurring: boolean;
}
