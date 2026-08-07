export class SpeechQueue {
    queue = [];
    maxReached = 0;
    /**
     * Add a request to the queue.
     * Higher priority (lower enum value) is placed closer to the front.
     */
    enqueue(request) {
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
    getNext() {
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
    interrupt(priority) {
        // Keep only requests with priority <= interrupting priority (i.e. more important or equal)
        this.queue = this.queue.filter(req => req.priority <= priority);
    }
    /**
     * Remove a specific request by ID.
     */
    cancel(requestId) {
        this.queue = this.queue.filter(req => req.id !== requestId);
    }
    /**
     * Get current queue metrics.
     */
    getMetrics() {
        return {
            currentLength: this.queue.length,
            maxReached: this.maxReached,
        };
    }
}
