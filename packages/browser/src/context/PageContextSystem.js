import crypto from 'crypto';
export class BrowserContextCache {
    cache = new Map();
    TTL = 1000 * 60 * 5; // 5 minutes
    set(hash, context) {
        this.cache.set(hash, { context, expiresAt: Date.now() + this.TTL });
    }
    get(hash) {
        const entry = this.cache.get(hash);
        if (!entry)
            return null;
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(hash);
            return null;
        }
        return entry.context;
    }
}
export class PageContextSystem {
    cache = new BrowserContextCache();
    async extractContext(rawDom, url) {
        const hash = crypto.createHash('md5').update(rawDom).digest('hex');
        const cached = this.cache.get(hash);
        if (cached)
            return cached;
        // Simulate DOM stripping
        const context = {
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
