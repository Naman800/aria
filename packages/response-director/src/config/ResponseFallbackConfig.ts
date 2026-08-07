export const RESPONSE_FALLBACKS = {
  safety: "Kya baat kar rahe ho? Let's talk about something else!",
  forbidden: "Hmm, let's change the topic. Batao, kya chal raha hai?",
  default: "Haan, aur batao? Let's talk about something interesting!"
};
export type FallbackKey = keyof typeof RESPONSE_FALLBACKS;
