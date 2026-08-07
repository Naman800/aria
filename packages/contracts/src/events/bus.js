/**
 * IEventBus interface — the public contract for the Event Bus.
 *
 * All concrete implementations (e.g. the in-process EventBus in packages/events)
 * must satisfy this interface. The interface is defined here so that every
 * package can depend on the abstraction without depending on the implementation.
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §6 (Event System)
 * Implements: 07_Engineering/Repository_Architecture.md §8 (Event System Philosophy)
 */
export {};
