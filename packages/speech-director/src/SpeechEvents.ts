export interface SpeechStartedEvent {
  timestamp: number;
}

export interface SpeechPartialEvent {
  text: string;
  timestamp: number;
}

export interface SpeechFinalEvent {
  text: string;
  confidence: number;
  timestamp: number;
}

export interface SpeechEndedEvent {
  timestamp: number;
}

export interface SpeechErrorEvent {
  error: string;
  timestamp: number;
}
