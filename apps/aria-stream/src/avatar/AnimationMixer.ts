import { AnimationLayer, AnimationState, createDefaultAnimationState } from './AnimationState';

export class AnimationMixer {
  private readonly layers: Map<string, AnimationLayer> = new Map();
  private readonly finalState: AnimationState = createDefaultAnimationState();
  private readonly layerOrder: AnimationLayer[] = [];

  public setLayer(layer: AnimationLayer): void {
    this.layers.set(layer.name, layer);
    this.rebuildLayerOrder();
  }

  public getLayer(name: string): AnimationLayer | undefined {
    return this.layers.get(name);
  }

  public evaluate(): AnimationState {
    // Reset finalState properties to baseline
    this.finalState.breath = 0.5;
    this.finalState.headAngleX = 0;
    this.finalState.headAngleY = 0;
    this.finalState.headAngleZ = 0;
    this.finalState.bodyAngleX = 0;
    this.finalState.bodyAngleY = 0;
    this.finalState.bodyAngleZ = 0;
    this.finalState.eyeLOpen = 1.0;
    this.finalState.eyeROpen = 1.0;
    this.finalState.eyeBallX = 0;
    this.finalState.eyeBallY = 0;
    this.finalState.mouthOpenY = 0;
    this.finalState.mouthForm = 0;
    this.finalState.activeExpression = null;
    this.finalState.expressionWeight = 1.0;
    this.finalState.opacity = 1.0;

    for (let i = 0; i < this.layerOrder.length; i++) {
      const layer = this.layerOrder[i];
      const weight = layer.weight;
      if (weight <= 0) continue;

      const s = layer.state;
      const mode = layer.blendMode;

      if (mode === 'override') {
        if (s.breath !== undefined) this.finalState.breath = s.breath * weight + this.finalState.breath * (1 - weight);
        if (s.headAngleX !== undefined) this.finalState.headAngleX = s.headAngleX * weight + this.finalState.headAngleX * (1 - weight);
        if (s.headAngleY !== undefined) this.finalState.headAngleY = s.headAngleY * weight + this.finalState.headAngleY * (1 - weight);
        if (s.headAngleZ !== undefined) this.finalState.headAngleZ = s.headAngleZ * weight + this.finalState.headAngleZ * (1 - weight);
        if (s.bodyAngleX !== undefined) this.finalState.bodyAngleX = s.bodyAngleX * weight + this.finalState.bodyAngleX * (1 - weight);
        if (s.bodyAngleY !== undefined) this.finalState.bodyAngleY = s.bodyAngleY * weight + this.finalState.bodyAngleY * (1 - weight);
        if (s.bodyAngleZ !== undefined) this.finalState.bodyAngleZ = s.bodyAngleZ * weight + this.finalState.bodyAngleZ * (1 - weight);
        if (s.eyeLOpen !== undefined) this.finalState.eyeLOpen = s.eyeLOpen * weight + this.finalState.eyeLOpen * (1 - weight);
        if (s.eyeROpen !== undefined) this.finalState.eyeROpen = s.eyeROpen * weight + this.finalState.eyeROpen * (1 - weight);
        if (s.eyeBallX !== undefined) this.finalState.eyeBallX = s.eyeBallX * weight + this.finalState.eyeBallX * (1 - weight);
        if (s.eyeBallY !== undefined) this.finalState.eyeBallY = s.eyeBallY * weight + this.finalState.eyeBallY * (1 - weight);
        if (s.mouthOpenY !== undefined) this.finalState.mouthOpenY = s.mouthOpenY * weight + this.finalState.mouthOpenY * (1 - weight);
        if (s.mouthForm !== undefined) this.finalState.mouthForm = s.mouthForm * weight + this.finalState.mouthForm * (1 - weight);
      } else if (mode === 'additive') {
        if (s.breath !== undefined) this.finalState.breath += s.breath * weight;
        if (s.headAngleX !== undefined) this.finalState.headAngleX += s.headAngleX * weight;
        if (s.headAngleY !== undefined) this.finalState.headAngleY += s.headAngleY * weight;
        if (s.headAngleZ !== undefined) this.finalState.headAngleZ += s.headAngleZ * weight;
        if (s.bodyAngleX !== undefined) this.finalState.bodyAngleX += s.bodyAngleX * weight;
        if (s.bodyAngleY !== undefined) this.finalState.bodyAngleY += s.bodyAngleY * weight;
        if (s.bodyAngleZ !== undefined) this.finalState.bodyAngleZ += s.bodyAngleZ * weight;
        if (s.eyeBallX !== undefined) this.finalState.eyeBallX += s.eyeBallX * weight;
        if (s.eyeBallY !== undefined) this.finalState.eyeBallY += s.eyeBallY * weight;
        if (s.mouthOpenY !== undefined) this.finalState.mouthOpenY += s.mouthOpenY * weight;
        if (s.mouthForm !== undefined) this.finalState.mouthForm += s.mouthForm * weight;
      } else if (mode === 'multiply') {
        if (s.eyeLOpen !== undefined) this.finalState.eyeLOpen *= 1.0 - (1.0 - s.eyeLOpen) * weight;
        if (s.eyeROpen !== undefined) this.finalState.eyeROpen *= 1.0 - (1.0 - s.eyeROpen) * weight;
      }

      if (s.activeExpression !== undefined && s.activeExpression !== null) {
        this.finalState.activeExpression = s.activeExpression;
      }
      if (s.expressionWeight !== undefined) {
        this.finalState.expressionWeight = s.expressionWeight;
      }
    }

    return this.finalState;
  }

  private rebuildLayerOrder(): void {
    this.layerOrder.length = 0;
    this.layers.forEach((layer) => this.layerOrder.push(layer));
    this.layerOrder.sort((a, b) => a.priority - b.priority);
  }
}
