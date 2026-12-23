# Clear Form

**Say it in your own words. Check every answer. Nothing is sent without you.**

Live demo: https://clear-form.vercel.app · Self-guided user test: https://clear-form.vercel.app/?test · Case study: https://simontvr.github.io/portfolio/work/clear-form

Clear Form is an AI assistant that helps people fill in a complicated administrative form.
Instead of decoding the form, you explain your situation, by text or by voice, in English,
French or Korean. The assistant fills in the fields, shows **where each answer came from**,
and **asks instead of guessing** when something is unclear. You confirm or correct every field;
the form can't be submitted until you have.

The form is fictional (a housing support application, 10 fields).

## The interaction, field by field

| State | What you see | Why |
|---|---|---|
| ● Green | "Filled from what you said" + your exact words | You can check an answer against its source in one glance |
| ? Yellow | "Please check" + one clarifying question | The AI had to interpret. Example: "my wife" doesn't prove a legal marriage |
| ✓ Confirmed | Locked until you press "Change" | Your decision always wins over the AI |
| ✎ Typed by you | Your own value; the AI won't overwrite it | You stay in control |

## Design decisions

- **The AI must show its source.** Each value comes with the exact words it was based on.
- **The interface doesn't trust the AI blindly.** `src/merge.ts` checks that every quote really
  appears in what the person said, and that every value fits its field (date, number, allowed
  options). If not, the field turns yellow, whatever the model's confidence.
- **Uncertainty is a feature.** The model is instructed to flag interpretations (legal status,
  approximate amounts, before or after tax, part-time household members, contradictions) and to
  ask one short question.
- **Nothing is sent without the person.** Every field needs an explicit confirmation; confirmed
  and hand-typed fields are never changed by the AI.
- **Voice goes through the text box.** Speech is transcribed into the input, so the person reads
  it before sending.
- **Status is never shown by colour alone** (icon + text), with labels for screen readers.

## How it works

```
Browser (React)                     Server function             Claude API
chat + form  ── POST /api/fill ──▶  api/fill.ts           ──▶   structured JSON output:
             ◀── proposals ──────   server/fill.ts         ◀──   value, source_quote,
src/merge.ts checks quotes and formats                           confidence, clarifying_question
```

The API key lives only in the server environment and never reaches the browser.

| Path | Role |
|---|---|
| `src/form.ts` | The form definition, shared by browser and server |
| `server/fill.ts` | Prompt, output schema and the Claude API call |
| `api/fill.ts` | Vercel serverless function |
| `src/merge.ts` | Applies the AI's proposals safely |
| `src/App.tsx`, `src/Chat.tsx`, `src/FieldCard.tsx` | Interface |
| `src/useSpeech.ts` | Voice input (Web Speech API, Chrome / Edge) |
| `src/session.ts` | Test session log (time, corrections, confidence) |
| `src/TestFlow.tsx`, `src/testStrings.ts` | Self-guided user test (`?test`): two tasks, random order, scoring against an answer key |
| `server/results.ts`, `api/results.ts` | Saves anonymous test results to private Vercel Blob storage |
| `docs/user-test-protocol.md` | User test protocol: form only vs assistant |

## Run it locally

```bash
npm install
cp .env.example .env.local   # then paste your Anthropic API key in .env.local
npm run dev
```

Open http://localhost:5173 (assistant) or http://localhost:5173/?mode=plain (form only).

## Deploy

Import the repository in Vercel, add `ANTHROPIC_API_KEY` as an environment variable (and optionally
`CLAUDE_MODEL`, default `claude-opus-5-5`), deploy.
Set a monthly spend limit on the Anthropic Console: the demo is public.
To collect self-guided test results, create a private Blob store linked to the project (it sets `BLOB_READ_WRITE_TOKEN`).

The interface uses the [Helsinki Design System](https://hds.hel.fi/) (`hds-core`, MIT) for its components and colours. The city in the form is fictional.

## User tests

Four people took the self-guided test (form alone vs assistant, in French). Observations, not statistics:

- Form alone: 5 wrong fields across 4 runs, all submitted with a confidence of 6 or 7 out of 7.
- Two of the first three testers never wrote to the assistant. The form is now folded behind a
  "Start in the conversation" panel until the first message; the next tester started in the chat.
- Two testers were blocked by a number typed as "1 550". Numbers are now normalised and errors
  appear under the field.
- With the assistant and the chat: 0 wrong fields in 2 runs, but slower.

Protocol: [docs/user-test-protocol.md](docs/user-test-protocol.md). Full story in the
[case study](https://simontvr.github.io/portfolio/work/clear-form).

---

Built by Simon Tauvron with Claude Code as a coding assistant. Every line was reviewed and can be
explained.
