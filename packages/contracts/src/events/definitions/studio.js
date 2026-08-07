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
export {};
