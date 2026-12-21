import { useRef, useState } from "react";
import { Chat } from "./Chat";
import { FieldCard } from "./FieldCard";
import { FIELDS, FORM_AGENCY, FORM_TITLE, optionLabel } from "./form";
import { emptyField, mergeProposals, valueIsValid, type Proposal } from "./merge";
import { downloadLog, newLog, type SessionLog } from "./session";
import { GREETING, type ChatMessage, type FieldState, type Lang } from "./types";

// ?mode=plain shows the form alone: the baseline for user tests.
const MODE: SessionLog["mode"] =
  new URLSearchParams(window.location.search).get("mode") === "plain" ? "plain" : "assistant";

const initialFields = () => Object.fromEntries(FIELDS.map((f) => [f.id, emptyField()]));

export default function App() {
  const [fields, setFields] = useState<Record<string, FieldState>>(initialFields);
  const [lang, setLang] = useState<Lang>("en");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<SessionLog>(() => newLog(MODE));
  const [done, setDone] = useState(false);
  const chatInput = useRef<HTMLTextAreaElement>(null);

  const assistant = MODE === "assistant";
  const shownMessages: ChatMessage[] = [{ role: "assistant", text: GREETING[lang] }, ...messages];

  // In assistant mode every field must be confirmed; in plain mode, filled and valid.
  const pending = FIELDS.filter((f) => {
    const s = fields[f.id];
    return assistant ? s.status !== "confirmed" : !valueIsValid(f, s.value);
  });

  function update(id: string, patch: Partial<FieldState>) {
    setFields((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
  }

  async function send(text: string) {
    const history: ChatMessage[] = [...messages, { role: "user", text }];
    setMessages(history);
    setBusy(true);
    setError(null);
    setLog((l) => ({ ...l, messagesSent: l.messagesSent + 1 }));

    const confirmed = Object.fromEntries(
      FIELDS.filter((f) => fields[f.id].status === "confirmed" || fields[f.id].status === "edited").map((f) => [
        f.id,
        fields[f.id].value,
      ]),
    );

    try {
      const res = await fetch("/api/fill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, confirmed, today: new Date().toISOString().slice(0, 10) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data: { reply: string; fields: Proposal[] } = await res.json();
      const userText = history.filter((m) => m.role === "user").map((m) => m.text).join("\n");

      setFields((cur) => {
        const next = mergeProposals(cur, data.fields, userText);
        const newFlags = FIELDS.filter(
          (f) => next[f.id].status === "uncertain" && cur[f.id].status !== "uncertain",
        ).length;
        if (newFlags) setLog((l) => ({ ...l, uncertainFlagsShown: l.uncertainFlagsShown + newFlags }));
        return next;
      });
      setMessages([...history, { role: "assistant", text: data.reply }]);
    } catch {
      setError("Something went wrong. Your message is kept: you can send another one or fill the form by hand.");
    } finally {
      setBusy(false);
    }
  }

  function submit() {
    if (pending.length) return;
    let kept = 0;
    let corrected = 0;
    for (const f of FIELDS) {
      const s = fields[f.id];
      if (s.aiValue === null) continue;
      if (s.value === s.aiValue) kept++;
      else corrected++;
    }
    const now = new Date();
    setLog((l) => ({
      ...l,
      submittedAt: now.toISOString(),
      durationSeconds: Math.round((now.getTime() - Date.parse(l.startedAt)) / 1000),
      aiProposalsKept: kept,
      aiProposalsCorrected: corrected,
      values: Object.fromEntries(FIELDS.map((f) => [f.id, fields[f.id].value])),
    }));
    setDone(true);
  }

  function restart() {
    setFields(initialFields());
    setMessages([]);
    setError(null);
    setLog(newLog(MODE));
    setDone(false);
  }

  if (done) {
    return (
      <main className="done">
        <h1>Nothing has been sent</h1>
        <p>This is a demo with a fictional form. Here is what you would have submitted:</p>
        <dl className="done__summary">
          {FIELDS.map((f) => (
            <div key={f.id}>
              <dt>{f.label}</dt>
              <dd>{f.kind === "select" ? optionLabel(f, fields[f.id].value) : fields[f.id].value}</dd>
            </div>
          ))}
        </dl>
        <fieldset className="done__confidence">
          <legend>How confident are you that this form is correct?</legend>
          <div className="scale">
            <span aria-hidden="true">Not at all</span>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <label key={n}>
                <input
                  type="radio"
                  name="confidence"
                  checked={log.confidence === n}
                  onChange={() => setLog((l) => ({ ...l, confidence: n }))}
                />
                {n}
              </label>
            ))}
            <span aria-hidden="true">Completely</span>
          </div>
        </fieldset>
        <div className="done__actions">
          <button type="button" disabled={!log.confidence} onClick={() => downloadLog(log)}>
            Save test results
          </button>
          <button type="button" className="secondary" onClick={restart}>
            Start over
          </button>
        </div>
      </main>
    );
  }

  return (
    <>
      <header className="top">
        <div>
          <p className="top__brand">Clear Form</p>
          <p className="top__tag">
            {assistant
              ? "Say it in your own words. Check every answer. Nothing is sent without you."
              : "Form only (test baseline)"}
          </p>
        </div>
        <a href={assistant ? "?mode=plain" : "?"} className="top__switch">
          {assistant ? "Form only version" : "Assistant version"}
        </a>
      </header>

      <main className={`layout ${assistant ? "" : "layout--plain"}`}>
        {assistant && (
          <Chat
            ref={chatInput}
            messages={shownMessages}
            busy={busy}
            error={error}
            lang={lang}
            onLangChange={setLang}
            onSend={send}
            onVoiceUsed={() => setLog((l) => (l.voiceUsed ? l : { ...l, voiceUsed: true }))}
          />
        )}

        <section className="form" aria-labelledby="form-title">
          <p className="form__agency">{FORM_AGENCY}</p>
          <h1 id="form-title">{FORM_TITLE}</h1>
          {assistant && (
            <p className="legend">
              <span className="chip chip--confident">● Filled from what you said</span>
              <span className="chip chip--uncertain">? Please check</span>
              <span className="chip chip--confirmed">✓ Confirmed by you</span>
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {FIELDS.map((f) => (
              <FieldCard
                key={f.id}
                field={f}
                state={fields[f.id]}
                showAssistant={assistant}
                onChange={(value) =>
                  update(f.id, { value, status: assistant ? "edited" : "empty", quote: null, question: null })
                }
                onConfirm={() => update(f.id, { status: "confirmed", question: null })}
                onUnlock={() => update(f.id, { status: "edited" })}
                onAnswer={() => chatInput.current?.focus()}
              />
            ))}
            <div className="form__submit">
              <p aria-live="polite">
                {pending.length === 0
                  ? "Everything is checked. You can submit."
                  : assistant
                    ? `${pending.length} of ${FIELDS.length} fields still need your confirmation.`
                    : `${pending.length} of ${FIELDS.length} fields are still empty or invalid.`}
              </p>
              <button type="submit" disabled={pending.length > 0}>
                Submit application
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
