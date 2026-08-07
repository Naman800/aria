export declare class SceneHistory {
    private history;
    logTransition(scene: string): void;
    getRecentTransitions(limit?: number): {
        scene: string;
        timestamp: number;
    }[];
}
