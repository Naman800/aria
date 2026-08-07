import { ParameterTarget } from './ParameterMixer';
/**
 * A simpler interface for overriding targets before they reach the mixer.
 */
export declare class OverrideManager {
    filterConflicts(targets: ParameterTarget[]): ParameterTarget[];
}
