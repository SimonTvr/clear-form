import { useRef, useState } from "react";
import { Chat, type Source } from "./Chat";
import { FieldCard } from "./FieldCard";
import { FIELDS, FORM_AGENCY, FORM_TITLE, optionLabel } from "./form";
import { emptyField, mergeProposals, valueIsValid, type Proposal } from "./merge";
import { downloadLog, newLog, type SessionLog } from "./session";
import { StatusBadge } from "./StatusBadge";
import { GREETING, type ChatMessage, type FieldState, type Lang } from "./types";

// ?mode=plain shows the form alone: the baseline for user tests.
const MODE: SessionLog["mode"] =
  new URLSearchParams(window.location.search).get("mode") === "plain" ? "plain" : "assistant";

const initialFields = () => Object.fromEntries(FIELDS.map((f) => [f.id, emptyField()]));

const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "fr", label: "FR" },
  { id: "ko", label: "한국어" },
];

function TopBar({ lang, onLang, assistant }: { lang: Lang; onLang: (l: Lang) => void; assistant: boolean }) {
  return (
    <header className="topbar">
      <p className="topbar__banner t-label-xs">Demo service · fictional form · nothing is sent</p>
      <div className="topbar__nav">
        <div className="brand">
          <span className="brand__dot" aria-hidden="true" />
          <span className="t-heading-sm">Clear Form</span>
          <span className="brand__service t-body-sm">for {FORM_AGENCY}</span>
        </div>
        <div className="topbar__right">
          {assistant && (
            <div className="segmented" role="group" aria-label="Language for voice input">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className="t-label-sm"
                  aria-pressed={lang === l.id}
                  onClick={() => onLang(l.id)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
          <a className="t-label-sm link" href={assistant ? "?mode=plain" : "?"}>
            {assistant ? "Form only" : "Assistant version"}
          </a>
        </div>
      </div>
    </header>
  );
}

function Progress({ fields }: { fields: Record<string, FieldState> }) {
  const confirmed = FIELDS.filter((f) => fields[f.id].status === "confirmed").length;
  const toCheck = FIELDS.filter((f) => fields[f.id].status === "uncertain").length;
  return (
    <div className="progress">
      <div className="progress__text">
        <span className="t-label-sm">
          {confirmed} of {FIELDS.length} confirmed
        </span>
        {toCheck > 0 && <span className="t-label-sm progress__check">{toCheck} to check</span>}
      </div>
      <div className="progress__track" aria-hidden="true">
        {FIELDS.map((f) => (
          <span key={f.id} className={`seg seg--${fields[f.id].status}`} />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [fields, setFields] = useState<Record<string, FieldState>>(initialFields);
  const [lang, setLang] = useState<Lang>("en");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<SessionLog>(() => newLog(MODE));
  const [done, setDone] = useState(false);
  const [tab, setTab] = useState<"chat" | "form">("chat"); // mobile only
  const chatInput = useRef<HTMLTextAreaElement>(null);

  const assistant = MODE === "assistant";
  const shownMessages: ChatMessage[] = [{ role: "assistant", text: GREETING[lang] }, ...messages];
  const sources: Source[] = FIELDS.flatMap((f) => {
    const s = fields[f.id];
    return s.quote && s.status !== "edited" ? [{ quote: s.quote, status: s.status }] : [];
  });
  const toCheck = FIELDS.filter((f) => fields[f.id].status === "uncertain").length;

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
      setError("The assistant is not answering right now. Your message is kept, and you can fill in the form by hand.");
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
    setTab("chat");
  }

  if (done) {
    return (
      <>
        <TopBar lang={lang} onLang={setLang} assistant={assistant} />
        <main className="done">
          <p className="t-label-xs accent">Review</p>
          <h1 className="t-heading-lg">Nothing has been sent</h1>
          <p className="t-body-lg muted">This is a demo with a fictional form. Here is what you would have submitted.</p>
          <dl className="done__summary">
            {FIELDS.map((f) => (
              <div key={f.id}>
                <dt className="t-body-sm muted">{f.label}</dt>
                <dd className="t-label-md">
                  {f.kind === "select" ? optionLabel(f, fields[f.id].value) : fields[f.id].value}
                </dd>
              </div>
            ))}
          </dl>
          <fieldset className="done__confidence">
            <legend className="t-label-md">How confident are you that this form is correct?</legend>
            <div className="scale">
              <span className="t-body-sm muted" aria-hidden="true">Not at all</span>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <label key={n} className={`scale__chip t-label-sm ${log.confidence === n ? "is-on" : ""}`}>
                  <input
                    type="radio"
                    name="confidence"
                    className="visually-hidden"
                    checked={log.confidence === n}
                    onChange={() => setLog((l) => ({ ...l, confidence: n }))}
                  />
                  {n}
                </label>
              ))}
              <span className="t-body-sm muted" aria-hidden="true">Completely</span>
            </div>
          </fieldset>
          <div className="done__actions">
            <button type="button" className="btn btn--primary t-label-md" disabled={!log.confidence} onClick={() => downloadLog(log)}>
              Save test results
            </button>
            <button type="button" className="btn btn--secondary t-label-md" onClick={restart}>
              Start over
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar lang={lang} onLang={setLang} assistant={assistant} />

      {assistant && (
        <div className="tabs" role="tablist" aria-label="View">
          <button role="tab" aria-selected={tab === "chat"} className="t-label-md" onClick={() => setTab("chat")}>
            Conversation
          </button>
          <button role="tab" aria-selected={tab === "form"} className="t-label-md" onClick={() => setTab("form")}>
            Form{toCheck > 0 && <span className="tabs__count">{toCheck} to check</span>}
          </button>
        </div>
      )}

      <main className={`layout ${assistant ? `layout--${tab}` : "layout--plain"}`}>
        {assistant && (
          <Chat
            ref={chatInput}
            messages={shownMessages}
            sources={sources}
            busy={busy}
            error={error}
            lang={lang}
            onSend={send}
            onVoiceUsed={() => setLog((l) => (l.voiceUsed ? l : { ...l, voiceUsed: true }))}
          />
        )}

        <section className="form" aria-labelledby="form-title">
          <header className="form__head">
            <p className="t-label-xs muted">{FORM_AGENCY}</p>
            <h1 id="form-title" className="t-heading-lg">
              {FORM_TITLE}
            </h1>
            {assistant ? (
              <>
                <Progress fields={fields} />
                <div className="legend">
                  <StatusBadge status="confident" />
                  <StatusBadge status="uncertain" />
                  <StatusBadge status="confirmed" />
                </div>
              </>
            ) : (
              <p className="t-body-md muted">Fill in every field, then submit.</p>
            )}
          </header>

          <form
            className="form__fields"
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
                onChoose={(value) => update(f.id, { value, status: "confirmed", question: null })}
                onUnlock={() => update(f.id, { status: "edited" })}
                onAnswer={() => {
                  setTab("chat");
                  setTimeout(() => chatInput.current?.focus(), 0);
                }}
              />
            ))}
            <div className="submitbar">
              <p className="t-body-sm" aria-live="polite">
                {pending.length === 0
                  ? "Everything is checked. You can submit."
                  : assistant
                    ? `${pending.length} of ${FIELDS.length} answers still need your confirmation.`
                    : `${pending.length} of ${FIELDS.length} fields are still empty or invalid.`}
              </p>
              <button type="submit" className="btn btn--primary t-label-md" disabled={pending.length > 0}>
                Submit application
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
