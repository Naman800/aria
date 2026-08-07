import { IVisualWorldModel } from '../interfaces';
export declare class VisualWorldModel implements IVisualWorldModel {
    private state;
    private activeScene;
    queryState(entity: string): any;
    getActiveScene(): any;
    updateState(entity: string, value: any): void;
    updateScene(scene: any): void;
}
