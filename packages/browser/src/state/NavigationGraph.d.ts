export interface NavigationNode {
    url: string;
    timestamp: number;
    referrer?: string;
    tabId: string;
}
export declare class NavigationGraph {
    private nodes;
    logNavigation(tabId: string, url: string, referrer?: string): void;
    getHistoryForTab(tabId: string): NavigationNode[];
}
