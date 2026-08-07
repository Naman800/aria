export interface IBrowserKernel {
    launch(): Promise<void>;
    shutdown(): Promise<void>;
}
export interface IBrowserProvider {
    launch(): Promise<void>;
    createSession(profile: string): Promise<IBrowserSession>;
    close(): Promise<void>;
}
export interface IBrowserSession {
    newTab(): Promise<ITab>;
    getTabs(): ITab[];
    close(): Promise<void>;
}
export interface PageContext {
    url: string;
    title: string;
    axTree: string;
    interactiveElements: Array<{
        id: string;
        type: string;
        label: string;
    }>;
}
export interface ITab {
    navigate(url: string): Promise<void>;
    click(selector: string): Promise<void>;
    type(selector: string, text: string): Promise<void>;
    getPageContext(): Promise<PageContext>;
}
