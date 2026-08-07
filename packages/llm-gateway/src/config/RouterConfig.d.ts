export type TaskType = 'chat' | 'coding' | 'offline';
export interface RouterConfig {
    readonly fallbackOrder: readonly string[];
}
export declare const ROUTER_CONFIGS: Record<TaskType, RouterConfig>;
