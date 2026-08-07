/**
 * Studio event payload definitions.
 *
 * Studio events originate from Aria Studio and are consumed only by
 * subsystems that need to react to creator configuration changes.
 *
 * Implements: 07_Engineering/Repository_Architecture.md §5 (Aria Studio)
 *
 * NOTE: Studio events must NEVER be emitted by the Aria Runtime.
 * The dependency boundary is strictly: Studio → Event Bus → Runtime subsystems.
 */
export interface StudioConfigUpdatedPayload {
    /** The dot-notation path of the configuration key that changed. */
    configKey: string;
    /** The new value (serialised as JSON-safe primitive). */
    newValue: unknown;
    /** The previous value, for rollback purposes. */
    previousValue: unknown;
}
export interface StudioReflectionRequestedPayload {
    /** ISO timestamp of the stream session to reflect on. */
    sessionTimestamp: string;
    /** Optional notes from the Creator to seed the reflection. */
    creatorNotes?: string;
}
