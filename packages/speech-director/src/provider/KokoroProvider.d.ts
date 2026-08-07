import type { ISpeechProvider, SpeechProviderHealthResult, SpeechOutput, EmotionVoiceProfile } from '@aria/contracts';
export declare class KokoroProvider implements ISpeechProvider {
    readonly id = "kokoro";
    readonly name = "Kokoro ONNX";
    readonly type = "local";
    readonly supportedLanguages: string[];
    private serverUrl;
    constructor(serverUrl?: string);
    checkHealth(): Promise<SpeechProviderHealthResult>;
    synthesize(text: string, profile: EmotionVoiceProfile, voiceId: string): Promise<SpeechOutput>;
    stop(): Promise<void>;
}
