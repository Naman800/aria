/**
 * PatternDetector — Stage 2 of the Reflection Pipeline
 *
 * Correlates recurring interaction signals across conversation observations.
 * Produces PatternCandidate records that evolve over time — each pattern
 * has temporal markers (firstObserved, lastObserved) and a strength score.
 *
 * This component is LLM-independent and deterministic.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type { PatternCandidate } from '@aria/contracts';

/**
 * Minimal input structure for pattern detection.
 */
export interface PatternInput {
  readonly topicsCovered: readonly string[];
  readonly strengths: readonly string[];
  readonly weaknesses: readonly string[];
  readonly totalMessages: number;
  readonly timestamp: number;
}

export class PatternDetector {
  /**
   * Minimum frequency threshold for a topic to become a pattern.
   */
  private static readonly MIN_FREQUENCY = 2;

  /**
   * Detect recurring patterns from analysis results.
   *
   * @param inputs - Array of analysis summaries across multiple sessions or conversations
   * @param existingPatterns - Previously detected patterns to update/strengthen
   */
  public detect(
    inputs: readonly PatternInput[],
    existingPatterns: readonly PatternCandidate[] = [],
  ): readonly PatternCandidate[] {
    const patternMap = new Map<string, PatternCandidate>();

    // ── Seed existing patterns ──────────────────────────────────────────
    for (const existing of existingPatterns) {
      patternMap.set(existing.description, existing);
    }

    // ── Count topic frequencies across inputs ───────────────────────────
    const topicFreq = new Map<string, { count: number; first: number; last: number }>();
    const weaknessFreq = new Map<string, { count: number; first: number; last: number }>();
    const strengthFreq = new Map<string, { count: number; first: number; last: number }>();

    for (const input of inputs) {
      for (const topic of input.topicsCovered) {
        const entry = topicFreq.get(topic) ?? { count: 0, first: input.timestamp, last: input.timestamp };
        entry.count++;
        entry.first = Math.min(entry.first, input.timestamp);
        entry.last = Math.max(entry.last, input.timestamp);
        topicFreq.set(topic, entry);
      }

      for (const weakness of input.weaknesses) {
        const entry = weaknessFreq.get(weakness) ?? { count: 0, first: input.timestamp, last: input.timestamp };
        entry.count++;
        entry.first = Math.min(entry.first, input.timestamp);
        entry.last = Math.max(entry.last, input.timestamp);
        weaknessFreq.set(weakness, entry);
      }

      for (const strength of input.strengths) {
        const entry = strengthFreq.get(strength) ?? { count: 0, first: input.timestamp, last: input.timestamp };
        entry.count++;
        entry.first = Math.min(entry.first, input.timestamp);
        entry.last = Math.max(entry.last, input.timestamp);
        strengthFreq.set(strength, entry);
      }
    }

    // ── Create/update patterns from recurring topics ────────────────────
    let nextId = patternMap.size;

    for (const [topic, freq] of topicFreq) {
      if (freq.count >= PatternDetector.MIN_FREQUENCY) {
        const desc = `Recurring topic: ${topic}`;
        const existing = patternMap.get(desc);
        if (existing) {
          patternMap.set(desc, Object.freeze({
            ...existing,
            frequency: existing.frequency + freq.count,
            strength: Math.min(1.0, existing.strength + 0.1 * freq.count),
            lastObserved: Math.max(existing.lastObserved, freq.last),
          }));
        } else {
          patternMap.set(desc, Object.freeze({
            id: `pat-${nextId++}`,
            description: desc,
            frequency: freq.count,
            strength: Math.min(1.0, 0.2 + 0.1 * freq.count),
            firstObserved: freq.first,
            lastObserved: freq.last,
          }));
        }
      }
    }

    // ── Create/update patterns from recurring weaknesses ────────────────
    for (const [weakness, freq] of weaknessFreq) {
      if (freq.count >= PatternDetector.MIN_FREQUENCY) {
        const desc = `Recurring weakness: ${weakness}`;
        const existing = patternMap.get(desc);
        if (existing) {
          patternMap.set(desc, Object.freeze({
            ...existing,
            frequency: existing.frequency + freq.count,
            strength: Math.min(1.0, existing.strength + 0.1 * freq.count),
            lastObserved: Math.max(existing.lastObserved, freq.last),
          }));
        } else {
          patternMap.set(desc, Object.freeze({
            id: `pat-${nextId++}`,
            description: desc,
            frequency: freq.count,
            strength: Math.min(1.0, 0.2 + 0.1 * freq.count),
            firstObserved: freq.first,
            lastObserved: freq.last,
          }));
        }
      }
    }

    // ── Create/update patterns from recurring strengths ─────────────────
    for (const [strength, freq] of strengthFreq) {
      if (freq.count >= PatternDetector.MIN_FREQUENCY) {
        const desc = `Recurring strength: ${strength}`;
        const existing = patternMap.get(desc);
        if (existing) {
          patternMap.set(desc, Object.freeze({
            ...existing,
            frequency: existing.frequency + freq.count,
            strength: Math.min(1.0, existing.strength + 0.1 * freq.count),
            lastObserved: Math.max(existing.lastObserved, freq.last),
          }));
        } else {
          patternMap.set(desc, Object.freeze({
            id: `pat-${nextId++}`,
            description: desc,
            frequency: freq.count,
            strength: Math.min(1.0, 0.2 + 0.1 * freq.count),
            firstObserved: freq.first,
            lastObserved: freq.last,
          }));
        }
      }
    }

    return Object.freeze([...patternMap.values()]);
  }
}
