export class NavigationGraph {
    nodes = [];
    logNavigation(tabId, url, referrer) {
        this.nodes.push({ tabId, url, timestamp: Date.now(), referrer });
    }
    getHistoryForTab(tabId) {
        return this.nodes.filter(n => n.tabId === tabId);
    }
}
