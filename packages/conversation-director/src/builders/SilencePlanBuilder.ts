import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
import type { PlanBuilder } from './GreetingPlanBuilder.js';

export class SilencePlanBuilder implements PlanBuilder {
  public readonly intentType = 'Silence Breaker';

  public build(context: ConversationDirectorContext): ConversationPlan {
    const backupGoals = context.characterState.streamContext.activeGoals;
    const backupGoal = backupGoals[0] ?? 'Initiate a random thought about internet culture.';

    return {
      goal: 'Break dead air silence to restore stream energy pacing.',
      strategy: `Introduce a new observation related to stream goal: "${backupGoal}".`,
      tone: 'neutral_observant',
      pacing: 'moderate',
      languageStyle: 'hinglish',
      dialogueStructure: 'DramaticObservation -> AskOpinion -> ResumeFlow',
      topicProgression: Object.freeze(['silence_break', 'new_topic_tangent']),
      expectedOutcome: Object.freeze({
        desiredViewerFeeling: 'intrigued and prompted to type',
        desiredCommunityEffect: 'refresh chat flow velocity',
        measurableSuccessCriteria: 'chat message rate spikes within 15s',
      }),
      interruptPolicy: 'ImmediateInterrupt',
    };
  }
}
