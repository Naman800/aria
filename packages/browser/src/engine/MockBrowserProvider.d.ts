import { IBrowserProvider, IBrowserSession, ITab, PageContext } from '../interfaces';
export declare class MockTab implements ITab {
    navigate(url: string): Promise<void>;
    click(selector: string): Promise<void>;
    type(selector: string, text: string): Promise<void>;
    getPageContext(): Promise<PageContext>;
}
export declare class MockSession implements IBrowserSession {
    private tabs;
    newTab(): Promise<ITab>;
    getTabs(): ITab[];
    close(): Promise<void>;
}
export declare class MockBrowserProvider implements IBrowserProvider {
    launch(): Promise<void>;
    createSession(profile: string): Promise<IBrowserSession>;
    close(): Promise<void>;
}
