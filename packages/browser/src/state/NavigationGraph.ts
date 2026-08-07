export interface NavigationNode {
  url: string;
  timestamp: number;
  referrer?: string;
  tabId: string;
}

export class NavigationGraph {
  private nodes: NavigationNode[] = [];

  public logNavigation(tabId: string, url: string, referrer?: string) {
    this.nodes.push({ tabId, url, timestamp: Date.now(), referrer });
  }

  public getHistoryForTab(tabId: string): NavigationNode[] {
    return this.nodes.filter(n => n.tabId === tabId);
  }
}
