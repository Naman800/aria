/**
 * SpeechQueue.ts — Prioritized Speech Request Queue
 *
 * Manages pending speech requests, ordering them by Priority.
 * Supports interruptions: higher priority requests can drop or pause 
 * lower priority ones based on priority distance.
 */
import { SpeechPriority, type SpeechRequest, type QueueMetrics } from '@aria/contracts';

export class SpeechQueue {
  private queue: SpeechRequest[] = [];
  private maxReached = 0;

  /**
   * Add a request to the queue.
   * Higher priority (lower enum value) is placed closer to the front.
   */
  public enqueue(request: SpeechRequest): void {
    // Sort logic: ascending order of SpeechPriority enum value.
    // 0 (SYSTEM) is highest, 4 (BACKGROUND) is lowest.
    
    // Find the correct insertion index to maintain order while keeping
    // FIFO ordering for requests of the same priority.
    let insertIndex = this.queue.length;
    for (let i = 0; i < this.queue.length; i++) {
      if (request.priority < this.queue[i].priority) {
        insertIndex = i;
        break;
      }
    }

    this.queue.splice(insertIndex, 0, request);

    if (this.queue.length > this.maxReached) {
      this.maxReached = this.queue.length;
    }
  }

  /**
   * Retrieve and remove the highest priority request.
   */
  public getNext(): SpeechRequest | null {
    if (this.queue.length === 0) {
      return null;
    }
    return this.queue.shift() || null;
  }

  /**
   * Interrupt the queue with a specific priority.
   * This removes all requests that have a STRICTLY LOWER priority
   * (higher enum value) than the interrupting priority.
   * 
   * E.g., interrupt(SYSTEM) removes CREATOR, MODERATOR, CONVERSATION, BACKGROUND.
   */
  public interrupt(priority: SpeechPriority): void {
    // Keep only requests with priority <= interrupting priority (i.e. more important or equal)
    this.queue = this.queue.filter(req => req.priority <= priority);
  }

  /**
   * Remove a specific request by ID.
   */
  public cancel(requestId: string): void {
    this.queue = this.queue.filter(req => req.id !== requestId);
  }

  /**
   * Get current queue metrics.
   */
  public getMetrics(): QueueMetrics {
    return {
      currentLength: this.queue.length,
      maxReached: this.maxReached,
    };
  }
}
