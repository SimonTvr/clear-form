// Applies the AI's proposals to the form, without ever trusting them blindly.
import { FIELDS, type FieldDef } from "./form";
import type { FieldState } from "./types";

export interface Proposal {
  id: string;
  value: string | null;
  source_quote: string | null;
  confidence: "confident" | "uncertain" | "not_mentioned";
  clarifying_question: string | null;
}

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

// A value is only shown as "sure" if its quote really appears in what the person said.
export function quoteIsReal(quote: string | null, userText: string): boolean {
  return !!quote && normalize(userText).includes(normalize(quote));
}

export function valueIsValid(field: FieldDef, value: string): boolean {
  switch (field.kind) {
    case "select":
      return !!field.options?.some((o) => o.value === value);
    case "number":
      return /^\d+(\.\d+)?$/.test(value);
    case "date":
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    default:
      return value.trim().length > 0;
  }
}

export function emptyField(): FieldState {
  return { value: "", quote: null, status: "empty", question: null, aiValue: null };
}

export function mergeProposals(
  current: Record<string, FieldState>,
  proposals: Proposal[],
  userText: string,
): Record<string, FieldState> {
  const next = { ...current };
  for (const field of FIELDS) {
    const p = proposals.find((x) => x.id === field.id);
    const cur = current[field.id];
    // The person's own work always wins over the AI.
    if (!p || cur.status === "confirmed" || cur.status === "edited") continue;

    if (p.confidence === "not_mentioned" || p.value === null || p.value === "") {
      next[field.id] = emptyField();
      continue;
    }

    let status: FieldState["status"] = p.confidence;
    let question = p.clarifying_question;
    if (!valueIsValid(field, p.value)) {
      status = "uncertain";
      question = question ?? "This value doesn't fit the field. Can you check it?";
    } else if (!quoteIsReal(p.source_quote, userText)) {
      status = "uncertain";
      question = question ?? "I couldn't find where you said this. Can you check it?";
    }
    next[field.id] = {
      value: p.value,
      // Never show a quote the person didn't actually say.
      quote: quoteIsReal(p.source_quote, userText) ? p.source_quote : null,
      status,
      question: status === "uncertain" ? question : null,
      aiValue: p.value,
    };
  }
  return next;
}
