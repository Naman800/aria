/**
 * ReflectionEngine — Top-level Reflection Coordinator
 *
 * Provides the public API surface for creating and running reflection sessions.
 * This is the main entry point for the @aria/reflection package.
 *
 * The engine manages dependencies (IMemorySystem, safeguards) and
 * creates ReflectionSession instances for each reflection run.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type { ReflectionSessionOptions, ReflectionResult, IMemorySystem } from '@aria/contracts';
import { ReflectionSession } from './ReflectionSession.js';
import { type SafeguardsOptions } from './config/SafeguardsConfig.js';
export interface ReflectionEngineOptions {
    readonly memorySystem?: IMemorySystem;
    readonly safeguards?: SafeguardsOptions;
}
export declare class ReflectionEngine {
    private readonly memorySystem?;
    private readonly safeguards;
    private sessionCounter;
    constructor(options?: ReflectionEngineOptions);
    /**
     * Create and execute a reflection session.
     *
     * @param conversationLogs - Array of conversation log entries to analyze
     * @param engagementMetrics - Optional engagement metrics for richer analysis
     * @returns Immutable ReflectionResult containing report, experiences, and proposals
     */
    reflect(conversationLogs: readonly string[], engagementMetrics?: Record<string, unknown>): Promise<ReflectionResult>;
    /**
     * Create a ReflectionSession with custom options for advanced usage.
     */
    createSession(options: ReflectionSessionOptions): ReflectionSession;
}
