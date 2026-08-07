/**
 * ReflectionEngine.test.ts — Unit tests for the full reflection pipeline.
 *
 * Verifies:
 * - End-to-end reflection flow
 * - Report generation with statistics
 * - Memory system receives only auto-approved proposals
 * - Empty conversation handling
 */
import { describe, it, expect, vi } from 'vitest';
import { ReflectionEngine } from '../ReflectionEngine.js';
function createMockMemorySystem() {
    const calls = [];
    return {
        calls,
        addMemory: vi.fn(async (content, importance, tags, source, timestamp) => {
            calls.push({ content, importance, tags, source, timestamp });
            return { id: `mock-${calls.length}` };
        }),
    };
}
describe('ReflectionEngine', () => {
    it('should produce a complete reflection result from conversation logs', async () => {
        const engine = new ReflectionEngine();
        const logs = [
            'Hey Aria! How are you?',
            'Tell me a joke!',
            'Haha that was funny!',
            'What do you know about gaming?',
            'Wow, that is amazing!',
            'Tell me more about gaming!',
            'Awesome, I love gaming too!',
            'Let me ask you a question?',
            'Do you like anime?',
            'Nice! I love anime too!',
        ];
        const result = await engine.reflect(logs);
        expect(result).toBeDefined();
        expect(result.report).toBeDefined();
        expect(result.report.sessionId).toContain('session-');
        expect(result.report.statistics.conversationsAnalyzed).toBe(1);
        expect(result.report.summary).toContain('messages');
        expect(result.experiences).toBeDefined();
        expect(Array.isArray(result.approvedProposals)).toBe(true);
    });
    it('should handle empty conversation logs gracefully', async () => {
        const engine = new ReflectionEngine();
        const result = await engine.reflect([]);
        expect(result.report.statistics.conversationsAnalyzed).toBe(1);
        expect(result.report.statistics.experiencesGenerated).toBe(0);
        expect(result.report.statistics.proposalsCreated).toBe(0);
        expect(result.experiences).toHaveLength(0);
        expect(result.approvedProposals).toHaveLength(0);
    });
    it('should send auto-approved proposals to the memory system', async () => {
        const mockMemory = createMockMemorySystem();
        const engine = new ReflectionEngine({ memorySystem: mockMemory });
        const logs = [
            'Wow that is amazing!',
            'Haha nice joke!',
            'Awesome stuff!',
            'This is so funny lol!',
            'Amazing stream today!',
            'Let me ask a question?',
            'Really nice content!',
        ];
        const result = await engine.reflect(logs);
        // Auto-approved proposals should have been sent to memory
        if (result.report.statistics.proposalsAutoApproved > 0) {
            expect(mockMemory.addMemory).toHaveBeenCalled();
            expect(mockMemory.calls.length).toBe(result.report.statistics.proposalsAutoApproved);
            // Verify all memory writes use 'reflection' as source
            for (const call of mockMemory.calls) {
                expect(call.source).toBe('reflection');
            }
        }
    });
    it('should not send blocked or pending proposals to the memory system', async () => {
        const mockMemory = createMockMemorySystem();
        const engine = new ReflectionEngine({ memorySystem: mockMemory });
        const result = await engine.reflect(['Hello', 'Short chat', 'Bye']);
        // Total memory writes should equal auto-approved count
        expect(mockMemory.calls.length).toBe(result.report.statistics.proposalsAutoApproved);
    });
    it('should include detected patterns in the report', async () => {
        const engine = new ReflectionEngine();
        // Provide sufficient data to trigger pattern detection
        const logs = [
            'Tell me about gaming!',
            'I love gaming so much!',
            'Wow gaming is awesome!',
            'Gaming is the best!',
            'More gaming please!',
            'Haha nice gaming joke!',
            'Amazing gaming content!',
        ];
        const result = await engine.reflect(logs);
        expect(result.report.detectedPatterns).toBeDefined();
        expect(Array.isArray(result.report.detectedPatterns)).toBe(true);
    });
    it('should produce immutable results', async () => {
        const engine = new ReflectionEngine();
        const result = await engine.reflect(['Hello there!', 'How are you?']);
        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.report)).toBe(true);
        expect(Object.isFrozen(result.report.statistics)).toBe(true);
    });
    it('should include statistics with correct structure', async () => {
        const engine = new ReflectionEngine();
        const result = await engine.reflect(['Test message 1', 'Test message 2']);
        const stats = result.report.statistics;
        expect(typeof stats.conversationsAnalyzed).toBe('number');
        expect(typeof stats.experiencesGenerated).toBe('number');
        expect(typeof stats.proposalsCreated).toBe('number');
        expect(typeof stats.proposalsAutoApproved).toBe('number');
        expect(typeof stats.proposalsRequiringApproval).toBe('number');
        expect(typeof stats.proposalsBlocked).toBe('number');
        expect(typeof stats.averageConfidence).toBe('number');
    });
});
