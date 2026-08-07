/**
 * @aria/reflection — Root Public API
 *
 * This package implements the Reflection Engine responsible for
 * post-stream analysis, memory consolidation, and learning proposal generation.
 *
 * The Reflection Engine discovers and recommends — it never directly
 * mutates memory. All memory updates pass through the Approval Policy.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
// ── Engine & Session ────────────────────────────────────────────────────────
export { ReflectionEngine } from './ReflectionEngine.js';
export { ReflectionSession } from './ReflectionSession.js';
// ── Analysis Components ─────────────────────────────────────────────────────
export { ConversationAnalyzer } from './analysis/ConversationAnalyzer.js';
export { PatternDetector } from './analysis/PatternDetector.js';
export { ExperienceExtractor } from './analysis/ExperienceExtractor.js';
// ── Proposal Components ─────────────────────────────────────────────────────
export { ProposalGenerator } from './proposal/ProposalGenerator.js';
export { ApprovalPolicy, DEFAULT_APPROVAL_POLICIES } from './proposal/ApprovalPolicy.js';
// ── Configuration ───────────────────────────────────────────────────────────
export { DEFAULT_SAFEGUARDS } from './config/SafeguardsConfig.js';
