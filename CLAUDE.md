# Clear Form

Portfolio project by Simon Tauvron for an AI Experience Engineer role (NCS AI Central, Singapore):
"shape how people ask for help, understand an AI response and stay in control".

## Product
A web assistant that helps people fill in a complicated administrative form (fictional, 10 fields,
housing support). The person explains their situation in writing or by voice (EN / FR / KO).
The AI proposes a value for each field, with the exact words it came from and a confidence level:
green = clear and sourced, orange = uncertain with a clarifying question. The person confirms or
corrects every field; submitting stays blocked until everything is confirmed. Key example: "my wife"
does not prove "married", so the AI asks instead of guessing.

## Stack
- React + TypeScript (Vite). App text in English.
- Claude API (structured JSON output per field: value, source_quote, confidence,
  clarifying_question) called from a server function (`api/fill.ts` on Vercel, same code served by
  the Vite dev server locally) so the API key never reaches the browser.
- Web Speech API for voice input.

## Rules
- Simple, readable code: Simon must be able to explain and verify every line in an interview.
- Accessible: keyboard, contrast, screen reader labels, status never conveyed by colour alone.
- The client never trusts the AI blindly: quotes are checked against what the person said and
  values against the field format (`src/merge.ts`).
- No invented numbers: user-test results in the case study come from real sessions only.
- Talk to Simon in French; code, comments and UI in English.
