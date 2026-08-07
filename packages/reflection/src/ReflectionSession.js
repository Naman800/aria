import { ConversationAnalyzer } from './analysis/ConversationAnalyzer.js';
import { PatternDetector } from './analysis/PatternDetector.js';
import { ExperienceExtractor } from './analysis/ExperienceExtractor.js';
import { ProposalGenerator } from './proposal/ProposalGenerator.js';
import { ApprovalPolicy } from './proposal/ApprovalPolicy.js';
import { DEFAULT_SAFEGUARDS } from './config/SafeguardsConfig.js';
export class ReflectionSession {
    options;
    memorySystem;
    safeguards;
    metadata;
    // Pipeline stages
    analyzer = new ConversationAnalyzer();
    patternDetector = new PatternDetector();
    experienceExtractor = new ExperienceExtractor();
    proposalGenerator = new ProposalGenerator();
    approvalPolicy = new ApprovalPolicy();
    constructor(options, deps = {}) {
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
    async run() {
        const timestamp = this.options.timestamp ?? Date.now();
        // ── Stage 1: Conversation Analysis ──────────────────────────────────
        this.metadata.status = 'analyzing';
        const analysis = this.analyzer.analyze(this.options.conversationLogs);
        // ── Stage 2: Pattern Detection ──────────────────────────────────────
        this.metadata.status = 'detecting';
        const patternInput = {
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
        experiences = experiences.filter((exp) => exp.confidence >= this.safeguards.minConfidenceThreshold);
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
        const approvedProposals = [];
        for (const result of approvalResults) {
            if (result.decision === 'auto_approved' && this.memorySystem) {
                await this.memorySystem.addMemory(result.proposal.content, result.proposal.importance, [...result.proposal.tags], 'reflection', timestamp);
                approvedProposals.push(result.proposal);
            }
        }
        // ── Stage 7: Reflection Report ──────────────────────────────────────
        const blockedCount = approvalResults.filter((r) => r.decision === 'blocked').length;
        const requiresApprovalCount = approvalResults.filter((r) => r.decision === 'requires_creator_approval').length;
        const totalConfidence = experiences.reduce((sum, e) => sum + e.confidence, 0);
        const statistics = Object.freeze({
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
        const report = Object.freeze({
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
    getStatus() {
        return this.metadata.status;
    }
}
