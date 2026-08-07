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
import type {
  ReflectionSessionOptions,
  ReflectionResult,
  IMemorySystem,
} from '@aria/contracts';
import { ReflectionSession } from './ReflectionSession.js';
import { DEFAULT_SAFEGUARDS, type SafeguardsOptions } from './config/SafeguardsConfig.js';

export interface ReflectionEngineOptions {
  readonly memorySystem?: IMemorySystem;
  readonly safeguards?: SafeguardsOptions;
}

export class ReflectionEngine {
  private readonly memorySystem?: IMemorySystem;
  private readonly safeguards: SafeguardsOptions;
  private sessionCounter = 0;

  constructor(options: ReflectionEngineOptions = {}) {
    this.memorySystem = options.memorySystem;
    this.safeguards = options.safeguards ?? DEFAULT_SAFEGUARDS;
  }

  /**
   * Create and execute a reflection session.
   *
   * @param conversationLogs - Array of conversation log entries to analyze
   * @param engagementMetrics - Optional engagement metrics for richer analysis
   * @returns Immutable ReflectionResult containing report, experiences, and proposals
   */
  public async reflect(
    conversationLogs: readonly string[],
    engagementMetrics?: Record<string, unknown>,
  ): Promise<ReflectionResult> {
    const sessionId = `session-${++this.sessionCounter}-${Date.now()}`;

    const sessionOptions: ReflectionSessionOptions = {
      sessionId,
      conversationLogs,
      engagementMetrics,
      timestamp: Date.now(),
    };

    const session = new ReflectionSession(sessionOptions, {
      memorySystem: this.memorySystem,
      safeguards: this.safeguards,
    });

    return session.run();
  }

  /**
   * Create a ReflectionSession with custom options for advanced usage.
   */
  public createSession(options: ReflectionSessionOptions): ReflectionSession {
    return new ReflectionSession(options, {
      memorySystem: this.memorySystem,
      safeguards: this.safeguards,
    });
  }
}
