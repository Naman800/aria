import { IVisualWorldModel } from '../interfaces';

export class VisualWorldModel implements IVisualWorldModel {
  private state = new Map<string, any>();
  private activeScene: any = null;

  public queryState(entity: string): any {
    return this.state.get(entity);
  }

  public getActiveScene(): any {
    return this.activeScene;
  }

  public updateState(entity: string, value: any): void {
    this.state.set(entity, value);
    // Emit event: world.state_changed
  }

  public updateScene(scene: any): void {
    this.activeScene = scene;
    // Emit event: scene.changed
  }
}
