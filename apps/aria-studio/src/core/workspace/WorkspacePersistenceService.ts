const WORKSPACE_KEY = 'aria-studio:workspace-layout';

export interface PanelState {
  id: string;
  isVisible: boolean;
  size?: number;
}

export interface WorkspaceLayout {
  sidebarWidth: number;
  bottomPanelHeight: number;
  activePanels: PanelState[];
}

const DEFAULT_LAYOUT: WorkspaceLayout = {
  sidebarWidth: 300,
  bottomPanelHeight: 250,
  activePanels: []
};

export class WorkspacePersistenceService {
  public saveLayout(layout: WorkspaceLayout): void {
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify(layout));
  }

  public loadLayout(): WorkspaceLayout {
    const data = localStorage.getItem(WORKSPACE_KEY);
    if (!data) return DEFAULT_LAYOUT;
    
    try {
      return JSON.parse(data) as WorkspaceLayout;
    } catch {
      return DEFAULT_LAYOUT;
    }
  }
}

export const workspacePersistence = new WorkspacePersistenceService();
