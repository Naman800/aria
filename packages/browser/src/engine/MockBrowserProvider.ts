import { IBrowserProvider, IBrowserSession, ITab, PageContext } from '../interfaces';

export class MockTab implements ITab {
  public async navigate(url: string): Promise<void> {}
  public async click(selector: string): Promise<void> {}
  public async type(selector: string, text: string): Promise<void> {}
  public async getPageContext(): Promise<PageContext> {
    return { url: 'about:blank', title: '', axTree: '', interactiveElements: [] };
  }
}

export class MockSession implements IBrowserSession {
  private tabs: ITab[] = [];
  
  public async newTab(): Promise<ITab> {
    const tab = new MockTab();
    this.tabs.push(tab);
    return tab;
  }
  
  public getTabs(): ITab[] {
    return this.tabs;
  }
  
  public async close(): Promise<void> {}
}

export class MockBrowserProvider implements IBrowserProvider {
  public async launch(): Promise<void> {}
  
  public async createSession(profile: string): Promise<IBrowserSession> {
    return new MockSession();
  }
  
  public async close(): Promise<void> {}
}
