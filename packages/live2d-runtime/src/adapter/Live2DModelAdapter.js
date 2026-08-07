export class Live2DModelAdapter {
    stack;
    timeline;
    constructor(stack, timeline) {
        this.stack = stack;
        this.timeline = timeline;
    }
    executeIntent(intent) {
        if (intent.action === 'Smile') {
            this.stack.push('Smile');
        }
        else if (intent.action === 'LookDown') {
            // Mock translating intent to timeline queue
        }
    }
}
