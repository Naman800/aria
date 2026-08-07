export class MockTab {
    async navigate(url) { }
    async click(selector) { }
    async type(selector, text) { }
    async getPageContext() {
        return { url: 'about:blank', title: '', axTree: '', interactiveElements: [] };
    }
}
export class MockSession {
    tabs = [];
    async newTab() {
        const tab = new MockTab();
        this.tabs.push(tab);
        return tab;
    }
    getTabs() {
        return this.tabs;
    }
    async close() { }
}
export class MockBrowserProvider {
    async launch() { }
    async createSession(profile) {
        return new MockSession();
    }
    async close() { }
}
