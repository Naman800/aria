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
 * Default safeguards — conservative values that protect identity.
 */
export const DEFAULT_SAFEGUARDS = Object.freeze({
    minConfidenceThreshold: 0.3,
    maxProposalsPerSession: 50,
    maxExperiencesPerSession: 20,
});
