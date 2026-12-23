import { useRef, useState, type ReactNode } from "react";
import { Chat, type Source } from "./Chat";
import { FieldCard, formatDate } from "./FieldCard";
import { Icon } from "./Icon";
import { FIELDS } from "./form";
import { LangContext, STRINGS, fieldText, useT } from "./i18n";
import { cleanValue, emptyField, mergeProposals, valueIsValid, type Proposal } from "./merge";
import { downloadLog, newLog, type SessionLog } from "./session";
import type { ChatMessage, FieldState, Lang } from "./types";

// ?mode=plain shows the form alone: the baseline for user tests.
const MODE: SessionLog["mode"] =
  new URLSearchParams(window.location.search).get("mode") === "plain" ? "plain" : "assistant";

const initialFields = () => Object.fromEntries(FIELDS.map((f) => [f.id, emptyField()]));

const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "fr", label: "FR" },
  { id: "ko", label: "한국어" },
];

export function TopBar({ lang, onLang, assistant, modeLink = true }: { lang: Lang; onLang: (l: Lang) => void; assistant: boolean; modeLink?: boolean }) {
  const t = useT();
  return (
    <header className="topbar">
      <p className="topbar__banner t-label-xs">{t.banner}</p>
      <div className="topbar__nav">
        <div className="brand">
          <span className="brand__dot" aria-hidden="true" />
          <span className="t-heading-sm">Clear Form</span>
          <span className="brand__service t-body-sm">{t.forAgency}</span>
        </div>
        <div className="topbar__right">
          {(
            <div className="segmented" role="group" aria-label={t.languageGroup}>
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
          {modeLink && (
            <a className="t-label-sm link" href={assistant ? "?mode=plain" : "?"}>
              {assistant ? t.formOnly : t.assistantVersion}
            </a>
          )}
        </div>
      </div>
      <div className="koro" aria-hidden="true" />
    </header>
  );
}

function Progress({ fields, onNext }: { fields: Record<string, FieldState>; onNext: () => void }) {
  const t = useT();
  const confirmed = FIELDS.filter((f) => fields[f.id].status === "confirmed").length;
  const toCheck = FIELDS.filter((f) => fields[f.id].status === "uncertain").length;
  return (
    <div className="progress">
      <div className="progress__text">
        <span className="t-label-sm">{t.confirmedCount(confirmed, FIELDS.length)}</span>
        {toCheck > 0 && <span className="t-label-sm progress__check">{t.toCheck(toCheck)}</span>}
      </div>
      <div className="progress__track" aria-hidden="true">
        {FIELDS.map((f) => (
          <span key={f.id} className={`seg seg--${fields[f.id].status}`} />
        ))}
      </div>
      {toCheck > 0 && (
        <button type="button" className="hds-button hds-button--secondary hds-button--small cf-next" onClick={onNext}>
          <Icon name="question" />
          {t.nextToCheck}
          <span aria-hidden="true">→</span>
        </button>
      )}
    </div>
  );
}

// A plain-text key: it explains the colours without looking like buttons.
function Legend() {
  const t = useT();
  return (
    <p className="legend t-body-sm">
      <span className="muted">{t.legendLabel}</span>
      <span className="legend__item legend__item--confident"><Icon name="dot" />{t.status.confident}</span>
      <span className="legend__item legend__item--uncertain"><Icon name="question" />{t.status.uncertain}</span>
      <span className="legend__item legend__item--confirmed"><Icon name="check" />{t.status.confirmed}</span>
    </p>
  );
}

interface AppProps {
  lang: Lang;
  onLang: (l: Lang) => void;
  mode?: SessionLog["mode"];
  task?: ReactNode; // guided test: the task banner shown above the form
  onFinish?: (log: SessionLog) => void; // guided test: called after the confidence rating
}

export default function App({ lang, onLang, mode = MODE, task, onFinish }: AppProps) {
  const [fields, setFields] = useState<Record<string, FieldState>>(initialFields);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<SessionLog>(() => newLog(mode));
  const [done, setDone] = useState(false);
  const [tab, setTab] = useState<"chat" | "form">("chat"); // mobile only
  const chatInput = useRef<HTMLTextAreaElement>(null);
  const reviewDialog = useRef<HTMLDialogElement>(null);
  const [reviewPicks, setReviewPicks] = useState<string[]>([]);
  const nextIndex = useRef(0);
  // Tests showed people skipping the conversation and typing in the fields. Until the first
  // message, the form stays folded and points to the chat; filling it in by hand stays one click away.
  const [manual, setManual] = useState(false);

  const assistant = mode === "assistant";
  const startInChat = assistant && messages.length === 0 && !manual;

  function focusChat() {
    setTab("chat");
    setTimeout(() => chatInput.current?.focus(), 0);
  }

  function fillMyself() {
    setManual(true);
    setLog((l) => ({ ...l, startedManually: true }));
  }
  const t = STRINGS[lang];
  const shownMessages: ChatMessage[] = [{ role: "assistant", text: t.greeting }, ...messages];
  const sources: Source[] = FIELDS.flatMap((f) => {
    const s = fields[f.id];
    return s.quote && s.status !== "edited" ? [{ quote: s.quote, status: s.status }] : [];
  });
  const toCheck = FIELDS.filter((f) => fields[f.id].status === "uncertain").length;
  // Green answers the person can review together, still one by one, in a single dialog.
  const greens = FIELDS.filter((f) => fields[f.id].status === "confident" && valueIsValid(f, fields[f.id].value));
  const lastReply = [...messages].reverse().find((m) => m.role === "assistant");
  const shown = (f: (typeof FIELDS)[number]) =>
    f.kind === "select" ? fieldText(t, f).option(fields[f.id].value) : f.kind === "date" ? formatDate(fields[f.id].value, lang) : fields[f.id].value;

  // In assistant mode every field must be confirmed; in plain mode, filled and valid.
  const pending = FIELDS.filter((f) => {
    const s = fields[f.id];
    return assistant ? s.status !== "confirmed" : !valueIsValid(f, s.value);
  });

  function update(id: string, patch: Partial<FieldState>) {
    setFields((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
  }

  // Jump to the next answer to check, in form order, wrapping around.
  function goToNextCheck() {
    const ids = FIELDS.filter((f) => fields[f.id].status === "uncertain").map((f) => f.id);
    if (!ids.length) return;
    const id = ids[nextIndex.current % ids.length];
    nextIndex.current += 1;
    setTab("form");
    setTimeout(() => {
      document.getElementById(`card-${id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
      document.getElementById(`field-${id}`)?.focus({ preventScroll: true });
    }, 0);
  }

  function openReview() {
    setReviewPicks(greens.map((f) => f.id));
    reviewDialog.current?.showModal();
  }

  function confirmReviewed() {
    setFields((all) => {
      const next = { ...all };
      for (const id of reviewPicks) next[id] = { ...next[id], status: "confirmed", question: null };
      return next;
    });
    setLog((l) => ({ ...l, bulkConfirmed: l.bulkConfirmed + reviewPicks.length }));
    reviewDialog.current?.close();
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
        body: JSON.stringify({ messages: history, confirmed, lang, today: new Date().toISOString().slice(0, 10) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data: { reply: string; fields: Proposal[] } = await res.json();
      const userText = history.filter((m) => m.role === "user").map((m) => m.text).join("\n");

      setFields((cur) => {
        const next = mergeProposals(cur, data.fields, userText, t);
        const newFlags = FIELDS.filter(
          (f) => next[f.id].status === "uncertain" && cur[f.id].status !== "uncertain",
        ).length;
        if (newFlags) setLog((l) => ({ ...l, uncertainFlagsShown: l.uncertainFlagsShown + newFlags }));
        return next;
      });
      setMessages([...history, { role: "assistant", text: data.reply }]);
    } catch {
      setError(t.error);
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
      values: Object.fromEntries(FIELDS.map((f) => [f.id, cleanValue(f, fields[f.id].value)])),
    }));
    setDone(true);
  }

  function restart() {
    setFields(initialFields());
    setMessages([]);
    setError(null);
    setLog(newLog(mode));
    setDone(false);
    setTab("chat");
  }

  if (done) {
    return (
      <LangContext.Provider value={lang}>
        <TopBar lang={lang} onLang={onLang} assistant={assistant} modeLink={!onFinish} />
        <main className="done">
          <div className="done__hero">
            <p className="t-label-xs accent">{t.review}</p>
            <h1 className="t-heading-lg">{t.nothingSent}</h1>
            <p className="t-body-lg muted">{t.doneIntro}</p>
          </div>
          <dl className="done__summary">
            {FIELDS.map((f) => (
              <div key={f.id}>
                <dt className="t-body-sm muted">{fieldText(t, f).label}</dt>
                <dd className="t-label-md">{shown(f)}</dd>
              </div>
            ))}
          </dl>
          <fieldset className="done__confidence">
            <legend className="t-label-md">{t.confidenceQ}</legend>
            <div className="scale">
              <span className="t-body-sm muted" aria-hidden="true">{t.notAtAll}</span>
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
              <span className="t-body-sm muted" aria-hidden="true">{t.completely}</span>
            </div>
          </fieldset>
          <div className="done__actions">
            {onFinish ? (
              <button type="button" className="hds-button hds-button--primary" disabled={!log.confidence} onClick={() => onFinish(log)}>
                {t.continue}
              </button>
            ) : (
              <>
                <button type="button" className="hds-button hds-button--primary" disabled={!log.confidence} onClick={() => downloadLog(log)}>
                  {t.saveResults}
                </button>
                <button type="button" className="hds-button hds-button--secondary" onClick={restart}>
                  {t.startOver}
                </button>
              </>
            )}
          </div>
        </main>
      </LangContext.Provider>
    );
  }

  return (
    <LangContext.Provider value={lang}>
      <TopBar lang={lang} onLang={onLang} assistant={assistant} modeLink={!onFinish} />
      {task && <div className="taskbar">{task}</div>}

      {assistant && (
        <div className="tabs" role="tablist" aria-label="View">
          <button role="tab" aria-selected={tab === "chat"} className="t-label-md" onClick={() => setTab("chat")}>
            {t.tabChat}
          </button>
          <button role="tab" aria-selected={tab === "form"} className="t-label-md" onClick={() => setTab("form")}>
            {t.tabForm}{toCheck > 0 && <span className="tabs__count">{t.toCheck(toCheck)}</span>}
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
            after={
              lastReply && !busy ? (
                <button type="button" className="hds-button hds-button--secondary hds-button--small mobile-only" onClick={() => setTab("form")}>
                  {t.seeForm(toCheck)} <span aria-hidden="true">→</span>
                </button>
              ) : null
            }
          />
        )}

        <section className="form" aria-labelledby="form-title">
          <header className="form__head">
            <p className="t-label-xs muted">{t.agency}</p>
            <h1 id="form-title" className="t-heading-lg">
              {t.formTitle}
            </h1>
            {startInChat ? null : assistant ? (
              <>
                <Progress fields={fields} onNext={goToNextCheck} />
                <Legend />
                {lastReply && (
                  <div className="context mobile-only">
                    <p className="t-label-xs muted">{t.lastMessage}</p>
                    <p className="t-body-sm context__text">{lastReply.text}</p>
                    <button
                      type="button"
                      className="hds-button hds-button--secondary hds-button--small"
                      onClick={() => {
                        setTab("chat");
                        setTimeout(() => chatInput.current?.focus(), 0);
                      }}
                    >
                      {t.reply}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="t-body-md muted">{t.plainIntro}</p>
            )}
          </header>

          {startInChat && (
            <div className="start">
              <h2 className="t-heading-sm">{t.startTitle}</h2>
              <p className="t-body-md">{t.startBody}</p>
              <ul className="start__fields t-body-sm" aria-label={t.startFieldsLabel}>
                {FIELDS.map((f) => <li key={f.id}>{fieldText(t, f).label}</li>)}
              </ul>
              <div className="start__actions">
                <button type="button" className="hds-button hds-button--primary" onClick={focusChat}>
                  <span className="desktop-only" aria-hidden="true">←</span> {t.startWriting}
                </button>
                <button type="button" className="link t-label-sm start__manual" onClick={fillMyself}>
                  {t.fillMyself}
                </button>
              </div>
            </div>
          )}

          <form
            hidden={startInChat}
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
                  ? t.allChecked
                  : assistant
                    ? t.pendingAssistant(pending.length, FIELDS.length)
                    : t.pendingPlain(pending.length, FIELDS.length) + (pending.length <= 3 ? ` (${pending.map((f) => fieldText(t, f).label).join(", ")})` : "")}
              </p>
              <div className="submitbar__actions">
                {assistant && greens.length > 1 && (
                  <button type="button" className="hds-button hds-button--secondary" onClick={openReview}>
                    <Icon name="check" />
                    {t.reviewGreen(greens.length)}
                  </button>
                )}
                <button type="submit" className="hds-button hds-button--primary" disabled={pending.length > 0}>
                  {t.submit}
                </button>
              </div>
            </div>
          </form>

          {/* Bulk confirmation still shows every answer and its source: the person reviews, then confirms. */}
          <dialog ref={reviewDialog} className="review" aria-labelledby="review-title">
            <h2 id="review-title" className="t-heading-sm">{t.reviewTitle}</h2>
            <p className="t-body-sm muted">{t.reviewIntro}</p>
            <ul className="review__list">
              {FIELDS.filter((f) => reviewPicks.includes(f.id) || greens.includes(f)).map((f) => (
                <li key={f.id}>
                  <div className="hds-checkbox review__item">
                    <input
                      id={`review-${f.id}`}
                      className="hds-checkbox__input"
                      type="checkbox"
                      checked={reviewPicks.includes(f.id)}
                      onChange={(e) =>
                        setReviewPicks((p) => (e.target.checked ? [...p, f.id] : p.filter((id) => id !== f.id)))
                      }
                    />
                    <label htmlFor={`review-${f.id}`} className="hds-checkbox__label review__text">
                      <span className="t-body-sm muted">{fieldText(t, f).label}</span>
                      <span className="t-label-md">{shown(f)}</span>
                      {fields[f.id].quote && <span className="t-quote-sm muted">“{fields[f.id].quote}”</span>}
                    </label>
                  </div>
                </li>
              ))}
            </ul>
            <div className="review__actions">
              <button type="button" className="hds-button hds-button--secondary" onClick={() => reviewDialog.current?.close()}>
                {t.cancel}
              </button>
              <button type="button" className="hds-button hds-button--primary" disabled={!reviewPicks.length} onClick={confirmReviewed}>
                <Icon name="check" />
                {t.confirmSelected(reviewPicks.length)}
              </button>
            </div>
          </dialog>
        </section>
      </main>
    </LangContext.Provider>
  );
}
