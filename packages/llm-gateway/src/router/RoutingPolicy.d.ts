import { type TaskType } from '../config/RouterConfig.js';
import type { ModelCapability } from '@aria/contracts';
export declare class RoutingPolicy {
    /**
     * Resolves the fallback ordering list matching the task type.
     */
    getFallbackOrder(taskType: TaskType): readonly string[];
    /**
     * Maps a context state format to a task type.
     */
    resolveTaskType(format: string): TaskType;
    /**
     * Resolves the required capabilities for a task.
     */
    getRequiredCapabilities(taskType: TaskType): readonly ModelCapability[];
}
export declare const routingPolicy: RoutingPolicy;
