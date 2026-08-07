import { AnimationLayer, AnimationState } from './AnimationState';

export type IdleState =
  | 'lookingAtViewer'
  | 'lookingAway'
  | 'lookingAround'
  | 'thinking'
  | 'listening'
  | 'speaking'
  | 'readingChat'
  | 'reactionPause';

export class IdleController {
  private currentState: IdleState = 'lookingAtViewer';
  private stateTimer: number = 0;
  private nextStateDuration: number = 4.0;

  private postureShiftX: number = 0;
  private postureShiftY: number = 0;
  private targetPostureX: number = 0;
  private targetPostureY: number = 0;

  public update(deltaTime: number, isSpeaking: boolean): { layer: AnimationLayer; gazeTarget: { x: number; y: number } } {
    this.stateTimer += deltaTime;

    if (isSpeaking) {
      this.currentState = 'speaking';
    } else if (this.stateTimer >= this.nextStateDuration) {
      this.stateTimer = 0;
      this.selectNextState();
    }

    // Smooth posture adjustment
    const alpha = 1.0 - Math.exp(-3.0 * deltaTime);
    this.postureShiftX += (this.targetPostureX - this.postureShiftX) * alpha;
    this.postureShiftY += (this.targetPostureY - this.postureShiftY) * alpha;

    let gazeTarget = { x: 0, y: 0 };

    switch (this.currentState) {
      case 'lookingAtViewer':
      case 'speaking':
        gazeTarget = { x: 0, y: 0 };
        break;
      case 'lookingAway':
        gazeTarget = { x: 0.4, y: 0.1 };
        break;
      case 'lookingAround':
        gazeTarget = { x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.4 };
        break;
      case 'thinking':
        gazeTarget = { x: -0.3, y: 0.5 };
        break;
      case 'listening':
        gazeTarget = { x: 0.1, y: -0.1 };
        break;
      case 'readingChat':
        gazeTarget = { x: -0.5, y: -0.2 };
        break;
      case 'reactionPause':
        gazeTarget = { x: 0, y: 0.2 };
        break;
    }

    const state: Partial<AnimationState> = {
      bodyAngleX: this.postureShiftX,
      bodyAngleZ: this.postureShiftY * 0.5,
    };

    return {
      layer: {
        name: 'Idle',
        priority: 10,
        weight: 1.0,
        blendMode: 'additive',
        state,
      },
      gazeTarget,
    };
  }

  private selectNextState(): void {
    const rand = Math.random();
    if (rand < 0.45) {
      this.currentState = 'lookingAtViewer';
      this.nextStateDuration = 4.0 + Math.random() * 4.0;
      this.targetPostureX = 0;
      this.targetPostureY = 0;
    } else if (rand < 0.65) {
      this.currentState = 'lookingAway';
      this.nextStateDuration = 2.0 + Math.random() * 2.0;
      this.targetPostureX = (Math.random() - 0.5) * 1.5;
    } else if (rand < 0.80) {
      this.currentState = 'thinking';
      this.nextStateDuration = 3.0 + Math.random() * 2.0;
    } else {
      this.currentState = 'readingChat';
      this.nextStateDuration = 2.5 + Math.random() * 2.5;
      this.targetPostureX = -1.0;
    }
  }

  public getCurrentState(): IdleState {
    return this.currentState;
  }
}
