import type {
  ConversationDirectorContext,
  ConversationDecision,
  ConversationPlan,
} from '@aria/contracts';
import { GreetingPlanBuilder, type PlanBuilder } from './builders/GreetingPlanBuilder.js';
import { TeasingPlanBuilder } from './builders/TeasingPlanBuilder.js';
import { SilencePlanBuilder } from './builders/SilencePlanBuilder.js';
import { FarewellPlanBuilder } from './builders/FarewellPlanBuilder.js';
import { ConversationPlanBuilder } from './builders/ConversationPlanBuilder.js';

export interface ConversationDirectorOptions {
  /** Optional list of custom plan builders to inject. If omitted, default builders are registered. */
  builders?: PlanBuilder[];
}

/**
 * ConversationDirector — Pure decision engine translating high-level intents
 * into abstract conversation plan instructions (ConversationPlan blueprints).
 *
 * Design constraints:
 *   1. Zero Event Bus/I/O side-effects.
 *   2. Plan builders are pure data generators.
 *   3. Exposes deeply frozen, immutable outputs.
 *   4. Completely independent of LLM or prompt construction details.
 */
export class ConversationDirector {
  private readonly builders = new Map<string, PlanBuilder>();

  constructor(options: ConversationDirectorOptions = {}) {
    const list = options.builders ?? [
      new GreetingPlanBuilder(),
      new TeasingPlanBuilder(),
      new SilencePlanBuilder(),
      new FarewellPlanBuilder(),
      new ConversationPlanBuilder(), // lowest priority catch-all fallback
    ];

    for (const builder of list) {
      this.builders.set(builder.intentType, builder);
    }
  }

  /**
   * Deterministically decides the next ConversationDecision plan.
   * Resolves in under 1ms.
   *
   * @param context - The active conversation stage and state container context.
   * @param timestamp - Optional clock override. Defaults to Date.now().
   */
  public generateDecision(
    context: ConversationDirectorContext,
    timestamp = Date.now(),
  ): Readonly<ConversationDecision> {
    const startTime = performance.now();
    
    const intentType = context.performanceDecision.intent.intentType;
    const builder = this.builders.get(intentType) ?? this.builders.get('Conversation')!;
    
    const plan = builder.build(context);

    // Collect list of alternative strategies for debugging logs
    const alternativeStrategies = Array.from(this.builders.keys())
      .filter((k) => k !== intentType)
      .map((k) => `BuildPlanForIntent_${k}`);

    const duration = performance.now() - startTime;

    return Object.freeze({
      plan: Object.freeze(plan),
      selectedStrategy: plan.strategy,
      planningReason: `Performance intent "${intentType}" matched successfully to builder "${builder.constructor.name}".`,
      alternativeStrategies: Object.freeze(alternativeStrategies),
      planningDuration: duration,
      confidence: context.performanceDecision.intent.confidence,
    });
  }

  /**
   * Exposes map of active builders.
   */
  public getBuildersMap(): Map<string, PlanBuilder> {
    return new Map(this.builders);
  }
}
export type { PlanBuilder };
