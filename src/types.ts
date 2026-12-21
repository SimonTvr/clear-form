export type Status = "empty" | "confident" | "uncertain" | "edited" | "confirmed";

export interface FieldState {
  value: string;
  quote: string | null; // the person's own words behind the value
  status: Status;
  question: string | null; // clarifying question when uncertain
  aiValue: string | null; // last value the AI proposed (to measure corrections)
}

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export type Lang = "en" | "fr" | "ko";

export const SPEECH_LANG: Record<Lang, string> = { en: "en-US", fr: "fr-FR", ko: "ko-KR" };
