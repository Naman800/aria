import { IVisionProvider } from '../../interfaces';

export class VisionTaskDispatcher {
  private providers = new Map<string, IVisionProvider>();

  public registerProvider(name: string, provider: IVisionProvider) {
    this.providers.set(name, provider);
  }

  public async dispatch(frame: Buffer, taskType: 'ocr' | 'scene' | 'object'): Promise<any> {
    const provider = this.getProviderForTask(taskType);
    if (!provider) throw new Error(`No provider for ${taskType}`);
    
    return await provider.analyzeFrame(frame, [taskType]);
  }

  private getProviderForTask(taskType: string): IVisionProvider | null {
    // Basic routing logic
    if (taskType === 'ocr') return this.providers.get('local-ocr') || null;
    return this.providers.get('cloud-vlm') || null;
  }
}
