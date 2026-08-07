import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
import type { PlanBuilder } from './GreetingPlanBuilder.js';

export class ConversationPlanBuilder implements PlanBuilder {
  public readonly intentType = 'Conversation';

  public build(context: ConversationDirectorContext): ConversationPlan {
    const isSerious = context.characterState.streamContext.format === 'serious';
    const activeTopic = context.characterState.streamContext.currentTopic ?? 'general_chat';
    
    return {
      goal: 'Maintain general conversation flow.',
      strategy: isSerious
        ? 'Speak thoughtfully and empathetically about the active topic.'
        : 'Share clever, witty commentary or observations about the active topic.',
      tone: isSerious ? 'thoughtful_serious' : 'neutral_observant',
      pacing: isSerious ? 'slow' : 'moderate',
      languageStyle: 'hinglish',
      dialogueStructure: 'CommentTopic -> InviteInput',
      topicProgression: Object.freeze([activeTopic]),
      expectedOutcome: Object.freeze({
        desiredViewerFeeling: 'intrigued and conversational',
        desiredCommunityEffect: 'sustain active conversational engagement',
        measurableSuccessCriteria: 'chatters continue sending messages regarding the active topic',
      }),
      interruptPolicy: 'SoftInterrupt',
    };
  }
}
