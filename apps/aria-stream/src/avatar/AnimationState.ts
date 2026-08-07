export type LayerBlendMode = 'override' | 'additive' | 'multiply' | 'weighted';

export interface AnimationState {
  breath: number;
  headAngleX: number;
  headAngleY: number;
  headAngleZ: number;
  bodyAngleX: number;
  bodyAngleY: number;
  bodyAngleZ: number;
  eyeLOpen: number;
  eyeROpen: number;
  eyeBallX: number;
  eyeBallY: number;
  mouthOpenY: number;
  mouthForm: number;
  activeExpression: string | null;
  expressionWeight: number;
  opacity: number;
}

export interface AnimationLayer {
  name: string;
  priority: number;
  weight: number;
  blendMode: LayerBlendMode;
  state: Partial<AnimationState>;
}

export function createDefaultAnimationState(): AnimationState {
  return {
    breath: 0.5,
    headAngleX: 0,
    headAngleY: 0,
    headAngleZ: 0,
    bodyAngleX: 0,
    bodyAngleY: 0,
    bodyAngleZ: 0,
    eyeLOpen: 1.0,
    eyeROpen: 1.0,
    eyeBallX: 0,
    eyeBallY: 0,
    mouthOpenY: 0,
    mouthForm: 0,
    activeExpression: null,
    expressionWeight: 1.0,
    opacity: 1.0,
  };
}
