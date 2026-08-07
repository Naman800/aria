/**
 * ApprovalPolicy.test.ts — Unit tests for the approval policy layer.
 *
 * Verifies:
 * - Auto-approval of safe categories
 * - Creator approval requirement for safety/creator categories
 * - Identity/personality mutation blocking
 * - Custom policy overrides
 * - Unknown category fallback
 */
import { describe, it, expect } from 'vitest';
import { ApprovalPolicy } from '../proposal/ApprovalPolicy.js';
function makeProposal(overrides = {}) {
    return Object.freeze({
        id: 'test-prop',
        proposedType: 'experience',
        content: 'Test proposal content',
        action: 'create',
        category: 'Conversation',
        importance: 0.5,
        tags: Object.freeze(['test']),
        approvalRequired: false,
        ...overrides,
    });
}
describe('ApprovalPolicy', () => {
    const policy = new ApprovalPolicy();
    it('should auto-approve safe learning categories', () => {
        const safeCategories = [
            'Conversation', 'Humor', 'Timing', 'Relationship',
            'Knowledge', 'Preference', 'Storytelling',
        ];
        for (const category of safeCategories) {
            const result = policy.evaluate(makeProposal({ category }));
            expect(result.decision).toBe('auto_approved');
        }
    });
    it('should require creator approval for safety-related proposals', () => {
        const result = policy.evaluate(makeProposal({
            category: 'Safety',
            approvalRequired: true,
        }));
        expect(result.decision).toBe('requires_creator_approval');
    });
    it('should require creator approval for creator preference proposals', () => {
        const result = policy.evaluate(makeProposal({
            category: 'CreatorPreference',
            approvalRequired: true,
        }));
        expect(result.decision).toBe('requires_creator_approval');
    });
    it('should block proposals containing personality change language', () => {
        const result = policy.evaluate(makeProposal({
            content: 'Personality change: make Aria more serious',
        }));
        expect(result.decision).toBe('blocked');
        expect(result.reason).toContain('personality or identity');
    });
    it('should block proposals containing identity change language', () => {
        const result = policy.evaluate(makeProposal({
            content: 'Identity update: change core character traits',
        }));
        expect(result.decision).toBe('blocked');
    });
    it('should block core trait modification proposals', () => {
        const result = policy.evaluate(makeProposal({
            content: 'Core trait change to be less playful',
        }));
        expect(result.decision).toBe('blocked');
    });
    it('should block character rewrite proposals', () => {
        const result = policy.evaluate(makeProposal({
            content: 'Character rewrite: new personality',
        }));
        expect(result.decision).toBe('blocked');
    });
    it('should respect the approvalRequired flag on proposals', () => {
        const result = policy.evaluate(makeProposal({
            category: 'Conversation',
            approvalRequired: true,
        }));
        expect(result.decision).toBe('requires_creator_approval');
    });
    it('should handle batch evaluation', () => {
        const proposals = [
            makeProposal({ id: 'p1', category: 'Humor' }),
            makeProposal({ id: 'p2', category: 'Safety', approvalRequired: true }),
            makeProposal({ id: 'p3', content: 'Personality change detected' }),
        ];
        const results = policy.evaluateAll(proposals);
        expect(results).toHaveLength(3);
        expect(results[0].decision).toBe('auto_approved');
        expect(results[1].decision).toBe('requires_creator_approval');
        expect(results[2].decision).toBe('blocked');
    });
    it('should support custom policy overrides', () => {
        const strictPolicy = new ApprovalPolicy([
            { category: 'Humor', decision: 'requires_creator_approval', reason: 'Custom: Humor needs review' },
        ]);
        const result = strictPolicy.evaluate(makeProposal({ category: 'Humor' }));
        expect(result.decision).toBe('requires_creator_approval');
        expect(result.reason).toContain('Custom');
    });
    it('should default to creator approval for unknown categories', () => {
        const customPolicy = new ApprovalPolicy([]);
        const result = customPolicy.evaluate(makeProposal({ category: 'Conversation' }));
        expect(result.decision).toBe('requires_creator_approval');
        expect(result.reason).toContain('Unknown category');
    });
});
