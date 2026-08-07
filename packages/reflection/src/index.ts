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
export { ReflectionEngine, type ReflectionEngineOptions } from './ReflectionEngine.js';
export { ReflectionSession, type ReflectionSessionDeps } from './ReflectionSession.js';

// ── Analysis Components ─────────────────────────────────────────────────────
export { ConversationAnalyzer, type ConversationObservation, type AnalysisResult } from './analysis/ConversationAnalyzer.js';
export { PatternDetector, type PatternInput } from './analysis/PatternDetector.js';
export { ExperienceExtractor, type ExtractionInput } from './analysis/ExperienceExtractor.js';

// ── Proposal Components ─────────────────────────────────────────────────────
export { ProposalGenerator } from './proposal/ProposalGenerator.js';
export { ApprovalPolicy, DEFAULT_APPROVAL_POLICIES, type CategoryPolicy } from './proposal/ApprovalPolicy.js';

// ── Configuration ───────────────────────────────────────────────────────────
export { DEFAULT_SAFEGUARDS, type SafeguardsOptions } from './config/SafeguardsConfig.js';

// ── Internal Types ──────────────────────────────────────────────────────────
export type { SessionStatus, SessionMetadata } from './types.js';

// ── Re-export contract types for consumer convenience ───────────────────────
export type {
  LearningCategory,
  ExperienceCandidate,
  PatternCandidate,
  MemoryUpdateProposal,
  ApprovalDecision,
  ApprovalResult,
  ReflectionStatistics,
  ReflectionReport,
  ReflectionSessionOptions,
  ReflectionResult,
  IMemorySystem,
} from '@aria/contracts';
