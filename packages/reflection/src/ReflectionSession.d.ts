/**
 * ReflectionSession — Session Coordinator
 *
 * Orchestrates a single reflection session through the full pipeline:
 *
 *   Conversation Logs
 *     → Conversation Analyzer
 *       → Pattern Detector
 *         → Experience Extractor
 *           → Proposal Generator
 *             → Approval Policy
 *               → Memory System
 *                 → Reflection Report
 *
 * Each session is self-contained and produces an immutable ReflectionResult.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type { ReflectionSessionOptions, ReflectionResult, IMemorySystem } from '@aria/contracts';
import { type SafeguardsOptions } from './config/SafeguardsConfig.js';
export interface ReflectionSessionDeps {
    readonly memorySystem?: IMemorySystem;
    readonly safeguards?: SafeguardsOptions;
}
export declare class ReflectionSession {
    private readonly options;
    private readonly memorySystem?;
    private readonly safeguards;
    private readonly metadata;
    private readonly analyzer;
    private readonly patternDetector;
    private readonly experienceExtractor;
    private readonly proposalGenerator;
    private readonly approvalPolicy;
    constructor(options: ReflectionSessionOptions, deps?: ReflectionSessionDeps);
    /**
     * Execute the full reflection pipeline and return an immutable result.
     */
    run(): Promise<ReflectionResult>;
    /**
     * Get current session status.
     */
    getStatus(): string;
}
