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
import type {
  ReflectionSessionOptions,
  ReflectionResult,
  ReflectionReport,
  ReflectionStatistics,
  MemoryUpdateProposal,
  IMemorySystem,
} from '@aria/contracts';
import { ConversationAnalyzer } from './analysis/ConversationAnalyzer.js';
import { PatternDetector, type PatternInput } from './analysis/PatternDetector.js';
import { ExperienceExtractor } from './analysis/ExperienceExtractor.js';
import { ProposalGenerator } from './proposal/ProposalGenerator.js';
import { ApprovalPolicy } from './proposal/ApprovalPolicy.js';
import { DEFAULT_SAFEGUARDS, type SafeguardsOptions } from './config/SafeguardsConfig.js';
import type { SessionMetadata } from './types.js';

export interface ReflectionSessionDeps {
  readonly memorySystem?: IMemorySystem;
  readonly safeguards?: SafeguardsOptions;
}

export class ReflectionSession {
  private readonly options: ReflectionSessionOptions;
  private readonly memorySystem?: IMemorySystem;
  private readonly safeguards: SafeguardsOptions;
  private readonly metadata: SessionMetadata;

  // Pipeline stages
  private readonly analyzer = new ConversationAnalyzer();
  private readonly patternDetector = new PatternDetector();
  private readonly experienceExtractor = new ExperienceExtractor();
  private readonly proposalGenerator = new ProposalGenerator();
  private readonly approvalPolicy = new ApprovalPolicy();

  constructor(options: ReflectionSessionOptions, deps: ReflectionSessionDeps = {}) {
    this.options = options;
    this.memorySystem = deps.memorySystem;
    this.safeguards = deps.safeguards ?? DEFAULT_SAFEGUARDS;
    this.metadata = {
      sessionId: options.sessionId,
      startedAt: options.timestamp ?? Date.now(),
      status: 'idle',
    };
  }

  /**
   * Execute the full reflection pipeline and return an immutable result.
   */
  public async run(): Promise<ReflectionResult> {
    const timestamp = this.options.timestamp ?? Date.now();

    // ── Stage 1: Conversation Analysis ──────────────────────────────────
    this.metadata.status = 'analyzing';
    const analysis = this.analyzer.analyze(this.options.conversationLogs);

    // ── Stage 2: Pattern Detection ──────────────────────────────────────
    this.metadata.status = 'detecting';
    const patternInput: PatternInput = {
      topicsCovered: analysis.topicsCovered,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      totalMessages: analysis.totalMessages,
      timestamp,
    };
    const patterns = this.patternDetector.detect([patternInput]);

    // ── Stage 3: Experience Extraction ──────────────────────────────────
    this.metadata.status = 'extracting';
    let experiences = this.experienceExtractor.extract({
      sessionId: this.options.sessionId,
      observations: analysis.observations,
      topicsCovered: analysis.topicsCovered,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
    });

    // Apply safeguard limits
    if (experiences.length > this.safeguards.maxExperiencesPerSession) {
      experiences = experiences.slice(0, this.safeguards.maxExperiencesPerSession);
    }

    // Filter by minimum confidence
    experiences = experiences.filter(
      (exp) => exp.confidence >= this.safeguards.minConfidenceThreshold,
    );

    // ── Stage 4: Proposal Generation ────────────────────────────────────
    this.metadata.status = 'proposing';
    let proposals = this.proposalGenerator.generate(experiences, patterns);

    // Apply safeguard limits
    if (proposals.length > this.safeguards.maxProposalsPerSession) {
      proposals = proposals.slice(0, this.safeguards.maxProposalsPerSession);
    }

    // ── Stage 5: Approval Policy ────────────────────────────────────────
    this.metadata.status = 'approving';
    const approvalResults = this.approvalPolicy.evaluateAll(proposals);

    // ── Stage 6: Memory System Updates (auto-approved only) ─────────────
    const approvedProposals: MemoryUpdateProposal[] = [];
    for (const result of approvalResults) {
      if (result.decision === 'auto_approved' && this.memorySystem) {
        await this.memorySystem.addMemory(
          result.proposal.content,
          result.proposal.importance,
          [...result.proposal.tags],
          'reflection',
          timestamp,
        );
        approvedProposals.push(result.proposal);
      }
    }

    // ── Stage 7: Reflection Report ──────────────────────────────────────
    const blockedCount = approvalResults.filter((r) => r.decision === 'blocked').length;
    const requiresApprovalCount = approvalResults.filter((r) => r.decision === 'requires_creator_approval').length;
    const totalConfidence = experiences.reduce((sum, e) => sum + e.confidence, 0);

    const statistics: ReflectionStatistics = Object.freeze({
      conversationsAnalyzed: 1,
      experiencesGenerated: experiences.length,
      proposalsCreated: proposals.length,
      proposalsAutoApproved: approvedProposals.length,
      proposalsRequiringApproval: requiresApprovalCount,
      proposalsBlocked: blockedCount,
      averageConfidence: experiences.length > 0
        ? parseFloat((totalConfidence / experiences.length).toFixed(3))
        : 0,
    });

    const report: ReflectionReport = Object.freeze({
      sessionId: this.options.sessionId,
      generatedAt: timestamp,
      summary: `Analyzed ${analysis.totalMessages} messages. Generated ${experiences.length} experiences, ${proposals.length} proposals. ${approvedProposals.length} auto-approved, ${requiresApprovalCount} pending creator review, ${blockedCount} blocked.`,
      strengths: Object.freeze([...analysis.strengths]),
      weaknesses: Object.freeze([...analysis.weaknesses]),
      detectedPatterns: patterns,
      proposals: approvalResults,
      statistics,
    });

    this.metadata.status = 'complete';
    this.metadata.completedAt = Date.now();

    return Object.freeze({
      report,
      experiences: Object.freeze([...experiences]),
      patterns,
      approvedProposals: Object.freeze(approvedProposals),
    });
  }

  /**
   * Get current session status.
   */
  public getStatus(): string {
    return this.metadata.status;
  }
}
