/**
 * SpeechQueue.ts — Prioritized Speech Request Queue
 *
 * Manages pending speech requests, ordering them by Priority.
 * Supports interruptions: higher priority requests can drop or pause
 * lower priority ones based on priority distance.
 */
import { SpeechPriority, type SpeechRequest, type QueueMetrics } from '@aria/contracts';
export declare class SpeechQueue {
    private queue;
    private maxReached;
    /**
     * Add a request to the queue.
     * Higher priority (lower enum value) is placed closer to the front.
     */
    enqueue(request: SpeechRequest): void;
    /**
     * Retrieve and remove the highest priority request.
     */
    getNext(): SpeechRequest | null;
    /**
     * Interrupt the queue with a specific priority.
     * This removes all requests that have a STRICTLY LOWER priority
     * (higher enum value) than the interrupting priority.
     *
     * E.g., interrupt(SYSTEM) removes CREATOR, MODERATOR, CONVERSATION, BACKGROUND.
     */
    interrupt(priority: SpeechPriority): void;
    /**
     * Remove a specific request by ID.
     */
    cancel(requestId: string): void;
    /**
     * Get current queue metrics.
     */
    getMetrics(): QueueMetrics;
}
