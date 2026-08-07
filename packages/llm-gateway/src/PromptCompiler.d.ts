import type { ModelContext, PromptCompilationResult } from '@aria/contracts';
/**
 * PromptCompiler — Deterministically converts ModelContext snapshot coordinates
 * into clean, provider-agnostic system instructions and message payloads.
 */
export declare class PromptCompiler {
    /**
     * Translates the unified ModelContext into messages.
     * Fulfills: Character presence directives, Speech Style constraints, and safety limits.
     */
    compile(context: ModelContext): PromptCompilationResult;
}
