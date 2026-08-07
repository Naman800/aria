export class BrowserTaskScheduler {
    queue = [];
    activeTask = null;
    schedule(task) {
        this.queue.push(task);
        this.queue.sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));
        this.tick();
    }
    getPriorityWeight(p) {
        switch (p) {
            case 'Critical': return 4;
            case 'High': return 3;
            case 'Normal': return 2;
            case 'Background': return 1;
        }
    }
    async tick() {
        if (this.activeTask || this.queue.length === 0)
            return;
        this.activeTask = this.queue.shift();
        try {
            await this.activeTask.execute();
        }
        catch (e) {
            console.error(`Task ${this.activeTask.name} failed`, e);
        }
        finally {
            this.activeTask = null;
            this.tick();
        }
    }
}
