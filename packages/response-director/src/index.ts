export { ResponseDirector, type ResponseDirectorOptions } from './ResponseDirector.js';
export { textNormalizer, TextNormalizer } from './normalization/TextNormalizer.js';
export { ValidationPipeline } from './ValidationPipeline.js';
export { ForbiddenWordsRule } from './rules/ForbiddenWordsRule.js';
export { SafetyRule } from './rules/SafetyRule.js';
export { ToneConsistencyRule } from './rules/ToneConsistencyRule.js';
export { LengthLimitRule } from './rules/LengthLimitRule.js';
export { RepetitionRule } from './rules/RepetitionRule.js';
export { RESPONSE_FALLBACKS } from './config/ResponseFallbackConfig.js';
export type { ValidationRule, RuleResult } from './ValidationRule.js';

// Re-export contract types from @aria/contracts for easy consumer access
export type {
  ValidationSeverity,
  ValidationStatus,
  ValidationIssue,
  ResponseMetrics,
  ValidationSummary,
  ValidatedResponse,
} from '@aria/contracts';
