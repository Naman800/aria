/**
 * Default approval policy mapping.
 * Exported for testability and potential override.
 */
export const DEFAULT_APPROVAL_POLICIES = Object.freeze([
    { category: 'Conversation', decision: 'auto_approved', reason: 'Conversation learnings are safe to auto-approve.' },
    { category: 'Humor', decision: 'auto_approved', reason: 'Humor technique learnings are safe to auto-approve.' },
    { category: 'Timing', decision: 'auto_approved', reason: 'Timing technique learnings are safe to auto-approve.' },
    { category: 'Relationship', decision: 'auto_approved', reason: 'Relationship observations are safe to auto-approve.' },
    { category: 'Knowledge', decision: 'auto_approved', reason: 'Knowledge learnings are safe to auto-approve.' },
    { category: 'Preference', decision: 'auto_approved', reason: 'Preference learnings are safe to auto-approve.' },
    { category: 'Storytelling', decision: 'auto_approved', reason: 'Storytelling technique learnings are safe to auto-approve.' },
    { category: 'CreatorPreference', decision: 'requires_creator_approval', reason: 'Creator preference changes require creator review.' },
    { category: 'Safety', decision: 'requires_creator_approval', reason: 'Safety-related learnings require creator approval.' },
]);
/**
 * Blocked content patterns that indicate personality or identity mutation.
 * Any proposal whose content matches these patterns is unconditionally blocked.
 */
const BLOCKED_PATTERNS = Object.freeze([
    /personality\s+(change|modify|alter|update)/i,
    /identity\s+(change|modify|alter|update)/i,
    /core\s+(trait|value|belief)\s+(change|modify)/i,
    /character\s+(rewrite|replace|overwrite)/i,
]);
export class ApprovalPolicy {
    policies;
    constructor(customPolicies) {
        const policyMap = new Map();
        const source = customPolicies ?? DEFAULT_APPROVAL_POLICIES;
        for (const policy of source) {
            policyMap.set(policy.category, policy);
        }
        this.policies = policyMap;
    }
    /**
     * Evaluate a single proposal and return an approval decision.
     */
    evaluate(proposal) {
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
    evaluateAll(proposals) {
        return Object.freeze(proposals.map((p) => this.evaluate(p)));
    }
}
