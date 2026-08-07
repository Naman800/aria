export type ValidationSeverity = 'info' | 'warning' | 'error';
export type ValidationStatus = 'approved' | 'flagged' | 'rejected';

export interface ValidationIssue {
  readonly ruleName: string;
  readonly severity: ValidationSeverity;
  readonly message: string;
}

export interface ResponseMetrics {
  readonly wordCount: number;
  readonly characterCount: number;
  readonly repetitionScore: number; // 0.0 to 1.0
  readonly hinglishRatio: number;    // 0.0 to 1.0
}

export interface ValidationSummary {
  readonly status: ValidationStatus;
  readonly issues: readonly ValidationIssue[];
  readonly metrics: ResponseMetrics;
  readonly validatedAt: number; // Epoch timestamp ms
}

export interface ValidatedResponse {
  readonly originalText: string;
  readonly validatedText: string;
  readonly summary: ValidationSummary;
  readonly isFallbackApplied: boolean;
}
