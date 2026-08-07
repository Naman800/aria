export class MemoryClassifier {
    /**
     * Deterministically classifies the candidate text content into a taxonomy type.
     */
    classify(content) {
        const text = content.toLowerCase();
        if (text.includes('creator') || text.includes('directives') || text.includes('manager')) {
            return 'creator';
        }
        if (text.includes('prefer') || text.includes('like') || text.includes('interest')) {
            return 'preference';
        }
        if (text.includes('friend') || text.includes('rapport') || text.includes('loyalty')) {
            return 'relationship';
        }
        if (text.includes('goal') || text.includes('target') || text.includes('stream goal')) {
            return 'goal';
        }
        if (text.includes('learned') || text.includes('technique') || text.includes('reflection')) {
            return 'experience';
        }
        if (text.includes('fact') || text.includes('trivia') || text.includes('database')) {
            return 'knowledge';
        }
        if (text.includes('stream highlights') || text.includes('broadcast')) {
            return 'episodic';
        }
        return 'conversation'; // default fallback episodic type
    }
}
export const memoryClassifier = new MemoryClassifier();
