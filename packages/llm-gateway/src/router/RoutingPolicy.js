import { ROUTER_CONFIGS } from '../config/RouterConfig.js';
export class RoutingPolicy {
    /**
     * Resolves the fallback ordering list matching the task type.
     */
    getFallbackOrder(taskType) {
        return ROUTER_CONFIGS[taskType]?.fallbackOrder ?? [];
    }
    /**
     * Maps a context state format to a task type.
     */
    resolveTaskType(format) {
        if (format === 'coding')
            return 'coding';
        if (format === 'offline')
            return 'offline';
        return 'chat';
    }
    /**
     * Resolves the required capabilities for a task.
     */
    getRequiredCapabilities(taskType) {
        if (taskType === 'coding')
            return ['chat', 'code'];
        return ['chat'];
    }
}
export const routingPolicy = new RoutingPolicy();
