export class SceneHistory {
  private history: Array<{ scene: string, timestamp: number }> = [];

  public logTransition(scene: string) {
    this.history.push({ scene, timestamp: Date.now() });
  }

  public getRecentTransitions(limit = 10) {
    return this.history.slice(-limit);
  }
}
