export type EmotionType =
  | 'Neutral'
  | 'Happy'
  | 'Excited'
  | 'Embarrassed'
  | 'Sad'
  | 'Thinking'
  | 'Confused'
  | 'Sleepy'
  | 'Angry'
  | 'Surprised';

export interface EmotionProfile {
  breathingSpeed: number;
  blinkFrequency: number;
  eyeOpenness: number;
  expressionName: string | null;
  mouthForm: number;
}

export class EmotionController {
  private currentEmotion: EmotionType = 'Neutral';

  private readonly profiles: Record<EmotionType, EmotionProfile> = {
    Neutral: { breathingSpeed: 1.0, blinkFrequency: 1.0, eyeOpenness: 1.0, expressionName: null, mouthForm: 0.0 },
    Happy: { breathingSpeed: 1.2, blinkFrequency: 1.1, eyeOpenness: 1.0, expressionName: 'lzx', mouthForm: 0.8 },
    Excited: { breathingSpeed: 1.5, blinkFrequency: 1.4, eyeOpenness: 1.0, expressionName: 'xxy', mouthForm: 1.0 },
    Embarrassed: { breathingSpeed: 1.3, blinkFrequency: 1.6, eyeOpenness: 0.9, expressionName: 'lh', mouthForm: -0.2 },
    Sad: { breathingSpeed: 0.8, blinkFrequency: 0.6, eyeOpenness: 0.8, expressionName: 'k', mouthForm: -0.6 },
    Thinking: { breathingSpeed: 0.9, blinkFrequency: 0.8, eyeOpenness: 0.95, expressionName: 'wh', mouthForm: -0.1 },
    Confused: { breathingSpeed: 1.1, blinkFrequency: 1.2, eyeOpenness: 0.95, expressionName: 'y', mouthForm: -0.3 },
    Sleepy: { breathingSpeed: 0.6, blinkFrequency: 0.4, eyeOpenness: 0.6, expressionName: null, mouthForm: -0.2 },
    Angry: { breathingSpeed: 1.4, blinkFrequency: 1.2, eyeOpenness: 1.0, expressionName: 'sq', mouthForm: -0.8 },
    Surprised: { breathingSpeed: 1.6, blinkFrequency: 2.0, eyeOpenness: 1.0, expressionName: 'wh', mouthForm: 0.4 },
  };

  public setEmotion(emotion: EmotionType): void {
    if (this.profiles[emotion]) {
      this.currentEmotion = emotion;
    }
  }

  public getProfile(): EmotionProfile {
    return this.profiles[this.currentEmotion];
  }

  public getCurrentEmotion(): EmotionType {
    return this.currentEmotion;
  }
}
