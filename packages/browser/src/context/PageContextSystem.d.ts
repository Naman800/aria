import { PageContext } from '../interfaces';
export declare class BrowserContextCache {
    private cache;
    private readonly TTL;
    set(hash: string, context: PageContext): void;
    get(hash: string): PageContext | null;
}
export declare class PageContextSystem {
    private cache;
    extractContext(rawDom: string, url: string): Promise<PageContext>;
}
