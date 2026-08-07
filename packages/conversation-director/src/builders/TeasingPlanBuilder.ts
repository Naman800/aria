import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
import type { PlanBuilder } from './GreetingPlanBuilder.js';

export class TeasingPlanBuilder implements PlanBuilder {
  public readonly intentType = 'Teasing';

  public build(context: ConversationDirectorContext): ConversationPlan {
    const valence = context.characterState.emotion.valence;
    // Pacing speeds up if she is excited/happy
    const pacing = valence > 0.4 ? 'fast' : 'moderate';

    return {
      goal: 'Tease the active regular chatter about their message in a witty manner.',
      strategy: 'Tease user playfully in Hinglish, connecting to a recent community gag.',
      tone: 'sarcastic_teasing',
      pacing,
      languageStyle: 'hinglish',
      dialogueStructure: 'TeaseComment -> rhetorical_question -> wait_for_chatter_reaction',
      topicProgression: Object.freeze(['viewer_teasing', 'current_topic']),
      expectedOutcome: Object.freeze({
        desiredViewerFeeling: 'playfully challenged and seen',
        desiredCommunityEffect: 'encourage banter and funny clip opportunities',
        measurableSuccessCriteria: 'viewer responds with laughing emotes or playful retorts within 10s',
      }),
      interruptPolicy: 'SoftInterrupt',
    };
  }
}
