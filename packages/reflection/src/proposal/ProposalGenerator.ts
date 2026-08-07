/**
 * ProposalGenerator — Stage 4 of the Reflection Pipeline
 *
 * Transforms ExperienceCandidate records into MemoryUpdateProposal items.
 * Proposals are classified but NOT decided — the ApprovalPolicy layer
 * determines their fate.
 *
 * The Reflection Engine only discovers and recommends.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type {
  ExperienceCandidate,
  MemoryUpdateProposal,
  PatternCandidate,
  LearningCategory,
} from '@aria/contracts';

export class ProposalGenerator {
  /**
   * Categories that require creator approval before memory persistence.
   */
  private static readonly CREATOR_APPROVAL_CATEGORIES: ReadonlySet<LearningCategory> = new Set([
    'Safety',
    'CreatorPreference',
  ]);

  /**
   * Generate memory update proposals from extracted experiences and patterns.
   *
   * @param experiences - ExperienceCandidate records from the ExperienceExtractor
   * @param patterns - PatternCandidate records from the PatternDetector
   * @returns Immutable array of MemoryUpdateProposal items
   */
  public generate(
    experiences: readonly ExperienceCandidate[],
    patterns: readonly PatternCandidate[],
  ): readonly MemoryUpdateProposal[] {
    const proposals: MemoryUpdateProposal[] = [];
    let nextId = 0;

    // ── Proposals from experience candidates ────────────────────────────
    for (const exp of experiences) {
      const approvalRequired = ProposalGenerator.CREATOR_APPROVAL_CATEGORIES.has(exp.category);

      proposals.push(Object.freeze({
        id: `prop-${nextId++}`,
        proposedType: 'experience',
        content: `[${exp.category}] ${exp.title}: ${exp.description}`,
        action: 'create' as const,
        category: exp.category,
        importance: exp.importance,
        tags: Object.freeze([
          exp.category.toLowerCase(),
          ...exp.sourceConversations,
        ]),
        approvalRequired,
      }));
    }

    // ── Proposals from strong patterns ──────────────────────────────────
    for (const pattern of patterns) {
      if (pattern.strength >= 0.4) {
        proposals.push(Object.freeze({
          id: `prop-${nextId++}`,
          proposedType: 'knowledge',
          content: `Pattern observation: ${pattern.description} (frequency: ${pattern.frequency}, strength: ${pattern.strength.toFixed(2)})`,
          action: 'create' as const,
          category: 'Knowledge' as LearningCategory,
          importance: Math.min(1.0, pattern.strength),
          tags: Object.freeze(['pattern', 'observation']),
          approvalRequired: false,
        }));
      }
    }

    return Object.freeze(proposals);
  }
}
