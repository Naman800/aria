import { IVisionProvider } from '../../interfaces';
export declare class VisionTaskDispatcher {
    private providers;
    registerProvider(name: string, provider: IVisionProvider): void;
    dispatch(frame: Buffer, taskType: 'ocr' | 'scene' | 'object'): Promise<any>;
    private getProviderForTask;
}
