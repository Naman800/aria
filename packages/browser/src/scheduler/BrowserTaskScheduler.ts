export type TaskPriority = 'Critical' | 'High' | 'Normal' | 'Background';

export interface IBrowserTask {
  id: string;
  name: string;
  priority: TaskPriority;
  execute(): Promise<void>;
}

export class BrowserTaskScheduler {
  private queue: IBrowserTask[] = [];
  private activeTask: IBrowserTask | null = null;

  public schedule(task: IBrowserTask) {
    this.queue.push(task);
    this.queue.sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));
    this.tick();
  }

  private getPriorityWeight(p: TaskPriority): number {
    switch (p) {
      case 'Critical': return 4;
      case 'High': return 3;
      case 'Normal': return 2;
      case 'Background': return 1;
    }
  }

  private async tick() {
    if (this.activeTask || this.queue.length === 0) return;
    
    this.activeTask = this.queue.shift()!;
    try {
      await this.activeTask.execute();
    } catch (e) {
      console.error(`Task ${this.activeTask.name} failed`, e);
    } finally {
      this.activeTask = null;
      this.tick();
    }
  }
}
