/**
 * ApprovalPolicy — Stage 5 of the Reflection Pipeline
 *
 * Filters MemoryUpdateProposal items based on categorization rules.
 * This is the gatekeeper between proposal generation and memory mutation.
 *
 * Default policy:
 *   - Technique learning:      Auto-approved
 *   - Preference learning:     Auto-approved
 *   - Relationship learning:   Auto-approved
 *   - Safety-related learning: Creator approval required
 *   - Personality changes:     Blocked
 *   - Identity changes:        Blocked
 *
 * The Reflection Engine only classifies proposals.
 * The Approval Policy decides what happens next.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type { MemoryUpdateProposal, ApprovalDecision, ApprovalResult, LearningCategory } from '@aria/contracts';
/**
 * Policy configuration for a single learning category.
 */
export interface CategoryPolicy {
    readonly category: LearningCategory;
    readonly decision: ApprovalDecision;
    readonly reason: string;
}
/**
 * Default approval policy mapping.
 * Exported for testability and potential override.
 */
export declare const DEFAULT_APPROVAL_POLICIES: readonly CategoryPolicy[];
export declare class ApprovalPolicy {
    private readonly policies;
    constructor(customPolicies?: readonly CategoryPolicy[]);
    /**
     * Evaluate a single proposal and return an approval decision.
     */
    evaluate(proposal: MemoryUpdateProposal): ApprovalResult;
    /**
     * Evaluate all proposals in batch.
     */
    evaluateAll(proposals: readonly MemoryUpdateProposal[]): readonly ApprovalResult[];
}
