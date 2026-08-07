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
export declare class WorkspacePersistenceService {
    saveLayout(layout: WorkspaceLayout): void;
    loadLayout(): WorkspaceLayout;
}
export declare const workspacePersistence: WorkspacePersistenceService;
