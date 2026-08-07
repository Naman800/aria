export interface IBrowserKernel {
  launch(): Promise<void>;
  shutdown(): Promise<void>;
  // We will expose state, scheduler, downloads, uploads here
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
  axTree: string; // Simplified markdown or tree representation
  interactiveElements: Array<{ id: string; type: string; label: string }>;
}

export interface ITab {
  navigate(url: string): Promise<void>;
  click(selector: string): Promise<void>;
  type(selector: string, text: string): Promise<void>;
  getPageContext(): Promise<PageContext>;
}
