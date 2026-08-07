/**
 * @aria/contracts — Reflection Engine Types
 *
 * Shared type definitions for the Reflection Engine package.
 * These types define the data structures used across reflection sessions,
 * analysis pipelines, proposal generation, and approval policies.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type { MemoryType } from '../memory/types.js';

// ─── Learning Categories ────────────────────────────────────────────────────

/**
 * Classification category for learning proposals.
 * Each proposal is tagged with exactly one category to drive
 * approval policy decisions and Creator Studio visualization.
 */
export type LearningCategory =
  | 'Conversation'
  | 'Humor'
  | 'Timing'
  | 'Relationship'
  | 'Knowledge'
  | 'Preference'
  | 'Storytelling'
  | 'CreatorPreference'
  | 'Safety';

// ─── Experience Candidate ───────────────────────────────────────────────────

/**
 * A distilled behavioral technique or skill extracted from conversation analysis.
 * Supports future Creator Studio review by including evidence and source tracing.
 */
export interface ExperienceCandidate {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: LearningCategory;
  /** Confidence in the extraction accuracy (0.0 to 1.0) */
  readonly confidence: number;
  /** Importance weighting for memory prioritization (0.0 to 1.0) */
  readonly importance: number;
  /** Evidence text explaining why this experience was generated */
  readonly evidence: string;
  /** IDs of conversations that contributed to this experience */
  readonly sourceConversations: readonly string[];
}

// ─── Pattern Candidate ──────────────────────────────────────────────────────

/**
 * A recurring interaction pattern detected across conversations.
 * Patterns evolve over time — they have temporal markers to track growth.
 */
export interface PatternCandidate {
  readonly id: string;
  readonly description: string;
  /** Number of times this pattern was observed */
  readonly frequency: number;
  /** Strength of the pattern signal (0.0 to 1.0) */
  readonly strength: number;
  /** Epoch timestamp of the first observation */
  readonly firstObserved: number;
  /** Epoch timestamp of the most recent observation */
  readonly lastObserved: number;
}

// ─── Memory Update Proposal ────────────────────────────────────────────────

/**
 * A proposed change to the Memory System.
 * The Reflection Engine generates proposals — it never directly mutates memory.
 * All proposals pass through the Approval Policy before reaching Memory System.
 */
export interface MemoryUpdateProposal {
  readonly id: string;
  /** Existing record ID if updating or decaying; undefined for new records */
  readonly targetRecordId?: string;
  readonly proposedType: MemoryType;
  readonly content: string;
  readonly action: 'create' | 'update' | 'decay';
  readonly category: LearningCategory;
  /** Importance score for the proposed memory (0.0 to 1.0) */
  readonly importance: number;
  /** Tags to attach to the memory record */
  readonly tags: readonly string[];
  /** Whether this proposal requires creator approval before execution */
  readonly approvalRequired: boolean;
}

// ─── Approval Decision ─────────────────────────────────────────────────────

/** Possible decisions rendered by the Approval Policy layer. */
export type ApprovalDecision = 'auto_approved' | 'requires_creator_approval' | 'blocked';

/**
 * Result of running a single proposal through the Approval Policy.
 */
export interface ApprovalResult {
  readonly proposal: MemoryUpdateProposal;
  readonly decision: ApprovalDecision;
  readonly reason: string;
}

// ─── Reflection Statistics ──────────────────────────────────────────────────

/**
 * Quantitative summary of a reflection session.
 * Suitable for Creator Studio dashboards and analytics.
 */
export interface ReflectionStatistics {
  readonly conversationsAnalyzed: number;
  readonly experiencesGenerated: number;
  readonly proposalsCreated: number;
  readonly proposalsAutoApproved: number;
  readonly proposalsRequiringApproval: number;
  readonly proposalsBlocked: number;
  readonly averageConfidence: number;
}

// ─── Reflection Report ─────────────────────────────────────────────────────

/**
 * Complete output of a reflection session.
 * Contains analysis results, proposals, approval decisions, and statistics.
 */
export interface ReflectionReport {
  readonly sessionId: string;
  readonly generatedAt: number;
  readonly summary: string;
  readonly strengths: readonly string[];
  readonly weaknesses: readonly string[];
  readonly detectedPatterns: readonly PatternCandidate[];
  readonly proposals: readonly ApprovalResult[];
  readonly statistics: ReflectionStatistics;
}

// ─── Reflection Session Types ───────────────────────────────────────────────

/**
 * Options provided when initiating a reflection session.
 */
export interface ReflectionSessionOptions {
  readonly sessionId: string;
  /** Conversation log entries to analyze */
  readonly conversationLogs: readonly string[];
  /** Optional engagement metrics for richer analysis */
  readonly engagementMetrics?: Record<string, unknown>;
  /** Epoch timestamp of the session start */
  readonly timestamp?: number;
}

/**
 * Complete result returned by a reflection session run.
 */
export interface ReflectionResult {
  readonly report: ReflectionReport;
  readonly experiences: readonly ExperienceCandidate[];
  readonly patterns: readonly PatternCandidate[];
  readonly approvedProposals: readonly MemoryUpdateProposal[];
}

// ─── IMemorySystem Interface ────────────────────────────────────────────────

/**
 * Abstract interface for the Memory System.
 * The Reflection Engine depends ONLY on this interface — never on concrete implementations.
 * This prevents circular dependencies and keeps packages modular.
 */
export interface IMemorySystem {
  addMemory(
    content: string,
    importance?: number,
    tags?: string[],
    source?: string,
    timestamp?: number,
  ): Promise<any>;
}
