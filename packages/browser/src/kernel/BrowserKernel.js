import { BrowserStateStore } from '../state/BrowserStateStore';
export class BrowserKernel {
    state;
    provider = null;
    constructor(provider) {
        this.state = new BrowserStateStore();
        this.provider = provider;
    }
    async launch() {
        this.state.setStatus('starting');
        try {
            await this.provider.launch();
            this.state.setStatus('online');
        }
        catch (e) {
            this.state.setStatus('crashed');
            throw e;
        }
    }
    async shutdown() {
        if (this.provider) {
            await this.provider.close();
        }
        this.state.setStatus('offline');
    }
}
