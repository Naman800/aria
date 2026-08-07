import type { Live2DModel } from 'pixi-live2d-display/cubism4';
import { AnimationMixer } from './AnimationMixer';
import { AnimationState } from './AnimationState';
import { AttentionController, AttentionTargetType } from './AttentionController';
import { BlinkController } from './BlinkController';
import { BreathingController } from './BreathingController';
import { DebugOverlay } from './DebugOverlay';
import { EmotionController, EmotionType } from './EmotionController';
import { ExpressionController } from './ExpressionController';
import { IdleController } from './IdleController';
import { LipSyncController } from './LipSyncController';
import { LookController } from './LookController';
import { MotionController, MotionGroup } from './MotionController';
import { ParameterWriter } from './ParameterWriter';

export class AvatarController {
  private model: Live2DModel | null = null;

  // Dedicated Modular Controllers
  private readonly mixer: AnimationMixer = new AnimationMixer();
  private readonly writer: ParameterWriter = new ParameterWriter();
  private readonly breathing: BreathingController = new BreathingController();
  private readonly blink: BlinkController = new BlinkController();
  private readonly look: LookController = new LookController();
  private readonly attention: AttentionController = new AttentionController();
  private readonly lipSync: LipSyncController = new LipSyncController();
  private readonly expression: ExpressionController = new ExpressionController();
  private readonly motion: MotionController = new MotionController();
  private readonly emotion: EmotionController = new EmotionController();
  private readonly idle: IdleController = new IdleController();
  private readonly debugOverlay: DebugOverlay = new DebugOverlay();

  private isSpeaking: boolean = false;

  public setModel(model: Live2DModel | null): void {
    this.model = model;
  }

  // === Runtime Public API Methods ===
  public lookAt(x: number, y: number): void {
    this.attention.setTarget('runtimeEvent', x, y);
  }

  public lookAtViewer(): void {
    this.attention.setTarget('viewer', 0, 0);
  }

  public lookAtMouse(x: number, y: number): void {
    this.attention.setTarget('mouse', x, y);
  }

  public lookAtChat(): void {
    this.attention.setTarget('chat', -0.5, -0.2);
  }

  public playMotion(group: MotionGroup, index: number = 0): void {
    this.motion.play(this.model, group, index);
  }

  public queueMotion(group: MotionGroup, index: number = 0): void {
    this.motion.queue(this.model, group, index);
  }

  public playExpression(name: string, weight: number = 1.0): void {
    this.expression.playExpression(this.model, name, weight);
  }

  public setEmotion(emotion: EmotionType): void {
    this.emotion.setEmotion(emotion);
    const profile = this.emotion.getProfile();
    if (profile.expressionName) {
      this.playExpression(profile.expressionName);
    }
  }

  public setAttention(type: AttentionTargetType, x: number, y: number): void {
    this.attention.setTarget(type, x, y);
  }

  public setSpeaking(isSpeaking: boolean): void {
    this.isSpeaking = isSpeaking;
  }

  public setListening(): void {
    this.isSpeaking = false;
    this.attention.setTarget('viewer', 0, 0);
  }

  public setThinking(): void {
    this.setEmotion('Thinking');
    this.attention.setTarget('idlePoint', -0.3, 0.4);
  }

  public setStreamingMode(_mode: string): void {
    // Mode state handler
  }

  public setMouthOpen(value: number): void {
    this.lipSync.setMouthOpen(value);
  }

  public setMouthForm(value: number): void {
    this.lipSync.setMouthForm(value);
  }

  public toggleDebugOverlay(): void {
    this.debugOverlay.toggle();
  }

  /**
   * Main per-frame update loop called by PIXI ticker.
   */
  public update(deltaTime: number): void {
    if (!this.model) return;

    const emotionProfile = this.emotion.getProfile();

    // 1. Idle & State-driven Gaze Target
    const idleResult = this.idle.update(deltaTime, this.isSpeaking);
    this.mixer.setLayer(idleResult.layer);

    // 2. Attention Target Interpolation
    const attTarget = this.attention.update(deltaTime);
    const finalGazeX = attTarget.x !== 0 || attTarget.y !== 0 ? attTarget.x : idleResult.gazeTarget.x;
    const finalGazeY = attTarget.x !== 0 || attTarget.y !== 0 ? attTarget.y : idleResult.gazeTarget.y;

    // 3. Breathing Subsystem (Modulated by Emotion)
    const breathingLayer = this.breathing.update(deltaTime, emotionProfile.breathingSpeed);
    this.mixer.setLayer(breathingLayer);

    // 4. Motion Subsystem
    const motionLayer = this.motion.update(deltaTime);
    this.mixer.setLayer(motionLayer);

    // 5. Expression Subsystem
    const expressionLayer = this.expression.update(deltaTime);
    this.mixer.setLayer(expressionLayer);

    // 6. Look & Head Follow Subsystem
    this.look.setTarget(finalGazeX, finalGazeY);
    const lookLayer = this.look.update(deltaTime);
    this.mixer.setLayer(lookLayer);

    // 7. Lip Sync Subsystem
    if (this.isSpeaking && emotionProfile.mouthForm !== 0) {
      this.lipSync.setMouthForm(emotionProfile.mouthForm);
    }
    const lipSyncLayer = this.lipSync.update(deltaTime);
    this.mixer.setLayer(lipSyncLayer);

    // 8. Eyelid Blink Subsystem (Modulated by Emotion)
    const blinkLayer = this.blink.update(deltaTime, emotionProfile.blinkFrequency);
    this.mixer.setLayer(blinkLayer);

    // 9. Evaluate Animation Mixer into Single AnimationState
    const finalState: AnimationState = this.mixer.evaluate();

    // 10. Single Parameter Commit Pass to Live2D
    this.writer.applyState(this.model, finalState);

    // 11. Render Live2D frame
    this.model.update(deltaTime * 1000);

    // 12. Optional Visual Telemetry Debugger
    this.debugOverlay.render({
      emotion: this.emotion.getCurrentEmotion(),
      motion: this.motion.getCurrentMotion(),
      expression: this.expression.getActiveExpression(),
      attentionTarget: this.attention.getCurrentTarget().type,
      blinkState: 'Active',
      idleState: this.idle.getCurrentState(),
      fps: 60,
      paramBreath: finalState.breath,
      paramEyeBallX: finalState.eyeBallX,
      paramEyeBallY: finalState.eyeBallY,
    });
  }

  public dispose(): void {
    this.model = null;
    this.isSpeaking = false;
    this.debugOverlay.dispose();
  }
}
