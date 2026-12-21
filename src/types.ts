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

export const GREETING: Record<Lang, string> = {
  en: "Hi! Tell me about your situation in your own words: who lives with you, your work, your housing. I'll fill in the form, and you check every field before anything is sent.",
  fr: "Bonjour ! Expliquez votre situation avec vos mots : qui vit avec vous, votre travail, votre logement. Je remplis le formulaire, et vous vérifiez chaque champ avant tout envoi.",
  ko: "안녕하세요! 상황을 편하게 말씀해 주세요. 함께 사는 사람, 일, 주거 상황 등을요. 제가 양식을 채우고, 제출 전에 모든 항목을 직접 확인하실 수 있어요.",
};
