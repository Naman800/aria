import { IBrowserState, BrowserStateStore } from '../state/BrowserStateStore';
import { IBrowserKernel, IBrowserProvider, IBrowserSession } from '../interfaces';

export class BrowserKernel implements IBrowserKernel {
  public state: BrowserStateStore;
  private provider: IBrowserProvider | null = null;

  constructor(provider: IBrowserProvider) {
    this.state = new BrowserStateStore();
    this.provider = provider;
  }

  public async launch(): Promise<void> {
    this.state.setStatus('starting');
    try {
      await this.provider!.launch();
      this.state.setStatus('online');
    } catch (e) {
      this.state.setStatus('crashed');
      throw e;
    }
  }

  public async shutdown(): Promise<void> {
    if (this.provider) {
      await this.provider.close();
    }
    this.state.setStatus('offline');
  }
}
