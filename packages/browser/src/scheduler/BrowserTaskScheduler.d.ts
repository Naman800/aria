export type TaskPriority = 'Critical' | 'High' | 'Normal' | 'Background';
export interface IBrowserTask {
    id: string;
    name: string;
    priority: TaskPriority;
    execute(): Promise<void>;
}
export declare class BrowserTaskScheduler {
    private queue;
    private activeTask;
    schedule(task: IBrowserTask): void;
    private getPriorityWeight;
    private tick;
}
