/**
 * ReflectionSession.test.ts — Unit tests for session orchestration.
 *
 * Verifies:
 * - Session status transitions
 * - Safeguard limits enforcement
 * - Session creation via engine
 */
import { describe, it, expect } from 'vitest';
import { ReflectionSession } from '../ReflectionSession.js';
import { ReflectionEngine } from '../ReflectionEngine.js';
describe('ReflectionSession', () => {
    it('should start with idle status', () => {
        const session = new ReflectionSession({
            sessionId: 'test-session-1',
            conversationLogs: ['Hello'],
        });
        expect(session.getStatus()).toBe('idle');
    });
    it('should transition to complete status after run', async () => {
        const session = new ReflectionSession({
            sessionId: 'test-session-2',
            conversationLogs: ['Hello!', 'Nice to meet you!', 'How are you?'],
        });
        await session.run();
        expect(session.getStatus()).toBe('complete');
    });
    it('should respect maxExperiencesPerSession safeguard', async () => {
        const session = new ReflectionSession({
            sessionId: 'test-safeguard',
            conversationLogs: Array.from({ length: 50 }, (_, i) => `Amazing wow incredible message ${i}!`),
        }, {
            safeguards: {
                minConfidenceThreshold: 0.0,
                maxProposalsPerSession: 100,
                maxExperiencesPerSession: 3,
            },
        });
        const result = await session.run();
        expect(result.experiences.length).toBeLessThanOrEqual(3);
    });
    it('should respect maxProposalsPerSession safeguard', async () => {
        const session = new ReflectionSession({
            sessionId: 'test-proposal-limit',
            conversationLogs: Array.from({ length: 50 }, (_, i) => `Wow amazing message ${i}!`),
        }, {
            safeguards: {
                minConfidenceThreshold: 0.0,
                maxProposalsPerSession: 2,
                maxExperiencesPerSession: 100,
            },
        });
        const result = await session.run();
        expect(result.report.statistics.proposalsCreated).toBeLessThanOrEqual(2);
    });
    it('should filter experiences below confidence threshold', async () => {
        const session = new ReflectionSession({
            sessionId: 'test-confidence',
            conversationLogs: ['Hello', 'World'],
        }, {
            safeguards: {
                minConfidenceThreshold: 0.99,
                maxProposalsPerSession: 50,
                maxExperiencesPerSession: 20,
            },
        });
        const result = await session.run();
        for (const exp of result.experiences) {
            expect(exp.confidence).toBeGreaterThanOrEqual(0.99);
        }
    });
    it('should be creatable via ReflectionEngine.createSession', async () => {
        const engine = new ReflectionEngine();
        const session = engine.createSession({
            sessionId: 'custom-session',
            conversationLogs: ['Test message'],
        });
        expect(session).toBeInstanceOf(ReflectionSession);
        const result = await session.run();
        expect(result.report.sessionId).toBe('custom-session');
    });
});
