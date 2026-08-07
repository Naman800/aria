import type { Live2DModel } from 'pixi-live2d-display/cubism4';
import { AnimationState } from './AnimationState';

export interface CubismCoreModelHandle {
  setParameterValueById?: (id: string, value: number) => void;
  getParameterIndex?: (id: string) => number;
  setParameterValueByIndex?: (index: number, value: number) => void;
}

export class ParameterWriter {
  public applyState(model: Live2DModel | null, state: AnimationState): void {
    if (!model) return;
    const coreModel = this.getCoreModel(model);
    if (!coreModel) return;

    // Breathing & Body
    this.writeParameter(coreModel, 'ParamBreath', state.breath);
    this.writeParameter(coreModel, 'ParamBodyAngleX', state.bodyAngleX);
    this.writeParameter(coreModel, 'ParamBodyAngleY', state.bodyAngleY);
    this.writeParameter(coreModel, 'ParamBodyAngleZ', state.bodyAngleZ);

    // Head Angles
    this.writeParameter(coreModel, 'ParamAngleX', state.headAngleX);
    this.writeParameter(coreModel, 'ParamAngleY', state.headAngleY);
    this.writeParameter(coreModel, 'ParamAngleZ', state.headAngleZ);

    // Eyelids & Gaze
    this.writeParameter(coreModel, 'ParamEyeLOpen', state.eyeLOpen);
    this.writeParameter(coreModel, 'ParamEyeROpen', state.eyeROpen);
    this.writeParameter(coreModel, 'ParamEyeBallX', state.eyeBallX);
    this.writeParameter(coreModel, 'ParamEyeBallY', state.eyeBallY);

    // Mouth & Lip Sync
    this.writeParameter(coreModel, 'ParamMouthOpenY', state.mouthOpenY);
    this.writeParameter(coreModel, 'ParamMouthForm', state.mouthForm);
  }

  private writeParameter(coreModel: CubismCoreModelHandle, id: string, value: number): void {
    try {
      if (typeof coreModel.setParameterValueById === 'function') {
        coreModel.setParameterValueById(id, value);
      } else if (typeof coreModel.getParameterIndex === 'function' && typeof coreModel.setParameterValueByIndex === 'function') {
        const index = coreModel.getParameterIndex(id);
        if (index >= 0) {
          coreModel.setParameterValueByIndex(index, value);
        }
      }
    } catch (_) {}
  }

  public getCoreModel(model: Live2DModel): CubismCoreModelHandle | null {
    const internalModel = (model as unknown as { internalModel?: { coreModel?: CubismCoreModelHandle } }).internalModel;
    return internalModel?.coreModel ?? null;
  }
}
