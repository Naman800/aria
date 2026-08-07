import { Runtime } from './Runtime';
import type { IRuntime, RuntimeOptions } from './contracts';

/**
 * Creates a new Aria Runtime instance.
 *
 * This is the sole public factory for the runtime. Call `runtime.start()`
 * after creation to begin the startup sequence.
 *
 * The runtime is NOT started on construction — this allows callers to
 * attach listeners before the first event fires.
 *
 * @example
 * const runtime = createRuntime({
 *   rawRuntimeConfig: {
 *     modelPath: process.env.MODEL_PATH,
 *     voiceProfile: process.env.VOICE_PROFILE,
 *   },
 * });
 *
 * await runtime.start();
 * const { logger, eventBus } = runtime.getContext();
 */
export function createRuntime(options: RuntimeOptions): IRuntime {
  return new Runtime(options);
}
