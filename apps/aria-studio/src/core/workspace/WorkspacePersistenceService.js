const WORKSPACE_KEY = 'aria-studio:workspace-layout';
const DEFAULT_LAYOUT = {
    sidebarWidth: 300,
    bottomPanelHeight: 250,
    activePanels: []
};
export class WorkspacePersistenceService {
    saveLayout(layout) {
        localStorage.setItem(WORKSPACE_KEY, JSON.stringify(layout));
    }
    loadLayout() {
        const data = localStorage.getItem(WORKSPACE_KEY);
        if (!data)
            return DEFAULT_LAYOUT;
        try {
            return JSON.parse(data);
        }
        catch {
            return DEFAULT_LAYOUT;
        }
    }
}
export const workspacePersistence = new WorkspacePersistenceService();
