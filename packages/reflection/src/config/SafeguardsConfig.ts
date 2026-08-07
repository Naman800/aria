/**
 * SafeguardsConfig — Reflection Safety Configuration
 *
 * Defines boundaries and thresholds that protect Aria's core identity
 * during reflection. These values are configurable but default to
 * conservative settings.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */

/**
 * Configuration for reflection safeguards.
 */
export interface SafeguardsOptions {
  /** Minimum confidence threshold for proposals to be generated (0.0 to 1.0) */
  readonly minConfidenceThreshold: number;
  /** Maximum number of proposals per session */
  readonly maxProposalsPerSession: number;
  /** Maximum number of experiences per session */
  readonly maxExperiencesPerSession: number;
}

/**
 * Default safeguards — conservative values that protect identity.
 */
export const DEFAULT_SAFEGUARDS: Readonly<SafeguardsOptions> = Object.freeze({
  minConfidenceThreshold: 0.3,
  maxProposalsPerSession: 50,
  maxExperiencesPerSession: 20,
});
