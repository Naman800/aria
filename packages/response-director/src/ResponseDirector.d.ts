import type { AIResponse, ModelContext, ValidatedResponse } from '@aria/contracts';
import type { ValidationRule } from './ValidationRule.js';
export interface ResponseDirectorOptions {
    rules?: ValidationRule[];
}
/**
 * ResponseDirector — Protection filter coordinator.
 * Fulfills: 06_Runtime/Runtime_Architecture.md (Validates output consistency and safety).
 */
export declare class ResponseDirector {
    private readonly pipeline;
    constructor(options?: ResponseDirectorOptions);
    /**
     * Cleans and validates the AI response text.
     * Maps safety errors to configured fallback text templates.
     */
    processResponse(response: AIResponse, context: ModelContext, validatedAt?: number): Readonly<ValidatedResponse>;
}
