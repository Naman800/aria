import type {
  AIResponse,
  ModelContext,
  ValidatedResponse,
} from '@aria/contracts';
import { textNormalizer } from './normalization/TextNormalizer.js';
import { ValidationPipeline } from './ValidationPipeline.js';
import { ForbiddenWordsRule } from './rules/ForbiddenWordsRule.js';
import { SafetyRule } from './rules/SafetyRule.js';
import { ToneConsistencyRule } from './rules/ToneConsistencyRule.js';
import { LengthLimitRule } from './rules/LengthLimitRule.js';
import { RepetitionRule } from './rules/RepetitionRule.js';
import { RESPONSE_FALLBACKS } from './config/ResponseFallbackConfig.js';
import type { ValidationRule } from './ValidationRule.js';

export interface ResponseDirectorOptions {
  rules?: ValidationRule[];
}

/**
 * ResponseDirector — Protection filter coordinator.
 * Fulfills: 06_Runtime/Runtime_Architecture.md (Validates output consistency and safety).
 */
export class ResponseDirector {
  private readonly pipeline: ValidationPipeline;

  constructor(options: ResponseDirectorOptions = {}) {
    // Priority order: ForbiddenWordsRule -> SafetyRule -> ToneConsistencyRule -> LengthLimitRule -> RepetitionRule
    const activeRules = options.rules ?? [
      new ForbiddenWordsRule(),
      new SafetyRule(),
      new ToneConsistencyRule(),
      new LengthLimitRule(),
      new RepetitionRule(),
    ];

    this.pipeline = new ValidationPipeline(activeRules);
  }

  /**
   * Cleans and validates the AI response text.
   * Maps safety errors to configured fallback text templates.
   */
  public processResponse(
    response: AIResponse,
    context: ModelContext,
    validatedAt = Date.now(),
  ): Readonly<ValidatedResponse> {
    // 1. Text Normalization
    const cleanedText = textNormalizer.normalize(response.text);

    // 2. Validation Execution
    const summary = this.pipeline.execute(cleanedText, context, validatedAt);

    // 3. Fallback resolution
    let validatedText = cleanedText;
    let isFallbackApplied = false;

    if (summary.status === 'rejected') {
      isFallbackApplied = true;
      
      // Determine target fallback phrasings
      const hasForbiddenWord = summary.issues.some((i) => i.ruleName === 'ForbiddenWordsRule');
      if (hasForbiddenWord) {
        validatedText = RESPONSE_FALLBACKS.forbidden;
      } else {
        // Default to safety block text fallback
        validatedText = RESPONSE_FALLBACKS.safety;
      }
    }

    return Object.freeze({
      originalText: response.text,
      validatedText,
      summary: Object.freeze({
        ...summary,
        issues: Object.freeze([...summary.issues]),
        metrics: Object.freeze({ ...summary.metrics }),
      }),
      isFallbackApplied,
    });
  }
}
