import { StreamEvent } from '@aria/contracts';

/**
 * Normalizes raw platform-specific payloads into strongly-typed StreamEvents.
 * T is the raw payload type (e.g. unknown or any parsed JSON object).
 */
export interface InboundNormalizer<T = unknown> {
    normalize(rawPayload: T): StreamEvent | null;
}
