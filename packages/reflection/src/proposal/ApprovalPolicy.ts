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
import type {
  MemoryUpdateProposal,
  ApprovalDecision,
  ApprovalResult,
  LearningCategory,
} from '@aria/contracts';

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
export const DEFAULT_APPROVAL_POLICIES: readonly CategoryPolicy[] = Object.freeze([
  { category: 'Conversation',       decision: 'auto_approved',              reason: 'Conversation learnings are safe to auto-approve.' },
  { category: 'Humor',              decision: 'auto_approved',              reason: 'Humor technique learnings are safe to auto-approve.' },
  { category: 'Timing',             decision: 'auto_approved',              reason: 'Timing technique learnings are safe to auto-approve.' },
  { category: 'Relationship',       decision: 'auto_approved',              reason: 'Relationship observations are safe to auto-approve.' },
  { category: 'Knowledge',          decision: 'auto_approved',              reason: 'Knowledge learnings are safe to auto-approve.' },
  { category: 'Preference',         decision: 'auto_approved',              reason: 'Preference learnings are safe to auto-approve.' },
  { category: 'Storytelling',       decision: 'auto_approved',              reason: 'Storytelling technique learnings are safe to auto-approve.' },
  { category: 'CreatorPreference',  decision: 'requires_creator_approval',  reason: 'Creator preference changes require creator review.' },
  { category: 'Safety',             decision: 'requires_creator_approval',  reason: 'Safety-related learnings require creator approval.' },
]);

/**
 * Blocked content patterns that indicate personality or identity mutation.
 * Any proposal whose content matches these patterns is unconditionally blocked.
 */
const BLOCKED_PATTERNS: readonly RegExp[] = Object.freeze([
  /personality\s+(change|modify|alter|update)/i,
  /identity\s+(change|modify|alter|update)/i,
  /core\s+(trait|value|belief)\s+(change|modify)/i,
  /character\s+(rewrite|replace|overwrite)/i,
]);

export class ApprovalPolicy {
  private readonly policies: ReadonlyMap<LearningCategory, CategoryPolicy>;

  constructor(customPolicies?: readonly CategoryPolicy[]) {
    const policyMap = new Map<LearningCategory, CategoryPolicy>();
    const source = customPolicies ?? DEFAULT_APPROVAL_POLICIES;

    for (const policy of source) {
      policyMap.set(policy.category, policy);
    }

    this.policies = policyMap;
  }

  /**
   * Evaluate a single proposal and return an approval decision.
   */
  public evaluate(proposal: MemoryUpdateProposal): ApprovalResult {
    // ── Check blocked patterns first (identity/personality protection) ──
    for (const pattern of BLOCKED_PATTERNS) {
      if (pattern.test(proposal.content)) {
        return Object.freeze({
          proposal,
          decision: 'blocked',
          reason: 'Proposal targets personality or identity — unconditionally blocked.',
        });
      }
    }

    // ── Check proposal's own flag ───────────────────────────────────────
    if (proposal.approvalRequired) {
      return Object.freeze({
        proposal,
        decision: 'requires_creator_approval',
        reason: 'Proposal was flagged as requiring creator approval.',
      });
    }

    // ── Look up category policy ─────────────────────────────────────────
    const policy = this.policies.get(proposal.category);
    if (policy) {
      return Object.freeze({
        proposal,
        decision: policy.decision,
        reason: policy.reason,
      });
    }

    // ── Fallback: require creator approval for unknown categories ───────
    return Object.freeze({
      proposal,
      decision: 'requires_creator_approval',
      reason: 'Unknown category — defaulting to creator approval required.',
    });
  }

  /**
   * Evaluate all proposals in batch.
   */
  public evaluateAll(proposals: readonly MemoryUpdateProposal[]): readonly ApprovalResult[] {
    return Object.freeze(proposals.map((p) => this.evaluate(p)));
  }
}
