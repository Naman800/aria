import { BrowserStateStore } from '../state/BrowserStateStore';
import { IBrowserKernel, IBrowserProvider } from '../interfaces';
export declare class BrowserKernel implements IBrowserKernel {
    state: BrowserStateStore;
    private provider;
    constructor(provider: IBrowserProvider);
    launch(): Promise<void>;
    shutdown(): Promise<void>;
}
