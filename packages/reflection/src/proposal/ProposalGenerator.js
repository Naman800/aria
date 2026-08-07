export class ProposalGenerator {
    /**
     * Categories that require creator approval before memory persistence.
     */
    static CREATOR_APPROVAL_CATEGORIES = new Set([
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
    generate(experiences, patterns) {
        const proposals = [];
        let nextId = 0;
        // ── Proposals from experience candidates ────────────────────────────
        for (const exp of experiences) {
            const approvalRequired = ProposalGenerator.CREATOR_APPROVAL_CATEGORIES.has(exp.category);
            proposals.push(Object.freeze({
                id: `prop-${nextId++}`,
                proposedType: 'experience',
                content: `[${exp.category}] ${exp.title}: ${exp.description}`,
                action: 'create',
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
                    action: 'create',
                    category: 'Knowledge',
                    importance: Math.min(1.0, pattern.strength),
                    tags: Object.freeze(['pattern', 'observation']),
                    approvalRequired: false,
                }));
            }
        }
        return Object.freeze(proposals);
    }
}
