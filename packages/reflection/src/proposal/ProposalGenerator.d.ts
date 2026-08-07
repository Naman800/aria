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
import type { ExperienceCandidate, MemoryUpdateProposal, PatternCandidate } from '@aria/contracts';
export declare class ProposalGenerator {
    /**
     * Categories that require creator approval before memory persistence.
     */
    private static readonly CREATOR_APPROVAL_CATEGORIES;
    /**
     * Generate memory update proposals from extracted experiences and patterns.
     *
     * @param experiences - ExperienceCandidate records from the ExperienceExtractor
     * @param patterns - PatternCandidate records from the PatternDetector
     * @returns Immutable array of MemoryUpdateProposal items
     */
    generate(experiences: readonly ExperienceCandidate[], patterns: readonly PatternCandidate[]): readonly MemoryUpdateProposal[];
}
