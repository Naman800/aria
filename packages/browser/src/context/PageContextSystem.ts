import { PageContext } from '../interfaces';
import crypto from 'crypto';

export class BrowserContextCache {
  private cache = new Map<string, { context: PageContext, expiresAt: number }>();
  private readonly TTL = 1000 * 60 * 5; // 5 minutes

  public set(hash: string, context: PageContext) {
    this.cache.set(hash, { context, expiresAt: Date.now() + this.TTL });
  }

  public get(hash: string): PageContext | null {
    const entry = this.cache.get(hash);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(hash);
      return null;
    }
    return entry.context;
  }
}

export class PageContextSystem {
  private cache = new BrowserContextCache();

  public async extractContext(rawDom: string, url: string): Promise<PageContext> {
    const hash = crypto.createHash('md5').update(rawDom).digest('hex');
    const cached = this.cache.get(hash);
    if (cached) return cached;

    // Simulate DOM stripping
    const context: PageContext = {
      url,
      title: 'Extracted Title',
      axTree: '# Main Content\nButton: Submit',
      interactiveElements: [
        { id: 'btn-1', type: 'button', label: 'Submit' }
      ]
    };

    this.cache.set(hash, context);
    return context;
  }
}
