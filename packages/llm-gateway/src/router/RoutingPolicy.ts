import { ROUTER_CONFIGS, type TaskType } from '../config/RouterConfig.js';
import type { ModelCapability } from '@aria/contracts';

export class RoutingPolicy {
  /**
   * Resolves the fallback ordering list matching the task type.
   */
  public getFallbackOrder(taskType: TaskType): readonly string[] {
    return ROUTER_CONFIGS[taskType]?.fallbackOrder ?? [];
  }

  /**
   * Maps a context state format to a task type.
   */
  public resolveTaskType(format: string): TaskType {
    if (format === 'coding') return 'coding';
    if (format === 'offline') return 'offline';
    return 'chat';
  }

  /**
   * Resolves the required capabilities for a task.
   */
  public getRequiredCapabilities(taskType: TaskType): readonly ModelCapability[] {
    if (taskType === 'coding') return ['chat', 'code'];
    return ['chat'];
  }
}
export const routingPolicy = new RoutingPolicy();
