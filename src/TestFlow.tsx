// Self-guided user test (open the site with ?test). Testers do the whole protocol alone:
// welcome → task 1 → task 2 → last questions → results to copy and send back.
// One task uses the form on its own, the other the assistant; the order is drawn at random.
import { useEffect, useState } from "react";
import App, { TopBar } from "./App";
import { FIELDS } from "./form";
import { LangContext } from "./i18n";
import type { SessionLog } from "./session";
import { ANSWER_KEY, SCENARIOS, TEST_STRINGS, type ScenarioId } from "./testStrings";
import type { Lang } from "./types";

type Mode = SessionLog["mode"];
interface Task { mode: Mode; scenario: ScenarioId }

// The four orders from docs/user-test-protocol.md, to balance learning effects.
const ORDERS: Task[][] = [
  [{ mode: "plain", scenario: "A" }, { mode: "assistant", scenario: "B" }],
  [{ mode: "assistant", scenario: "A" }, { mode: "plain", scenario: "B" }],
  [{ mode: "plain", scenario: "B" }, { mode: "assistant", scenario: "A" }],
  [{ mode: "assistant", scenario: "B" }, { mode: "plain", scenario: "A" }],
];

interface Run extends Task {
  log: SessionLog;
  cardReopened: number;
  wrongFields: string[];
}

interface Answers {
  prefer: string;
  why: string;
  doubt: string;
  yellow: string;
  age: string;
  firstLanguage: string;
  harder: string;
}

interface TestState {
  order: number;
  step: "welcome" | "brief" | "task" | "questions" | "results";
  taskIndex: 0 | 1;
  runs: Run[];
  answers: Answers;
  sent?: boolean; // results already sent to /api/results
}

const STORAGE_KEY = "clear-form-test";
const EMPTY_ANSWERS: Answers = { prefer: "", why: "", doubt: "", yellow: "", age: "", firstLanguage: "", harder: "" };

function freshState(): TestState {
  return { order: Math.floor(Math.random() * ORDERS.length), step: "welcome", taskIndex: 0, runs: [], answers: EMPTY_ANSWERS };
}

// Keep progress if the tester reloads the page (a task in progress starts again).
function loadState(): TestState {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      const state = JSON.parse(saved) as TestState;
      return state.step === "task" ? { ...state, step: "brief" } : state;
    }
  } catch {
    // Storage unavailable or corrupted: start fresh.
  }
  return freshState();
}

// A submitted value is right if it matches the answer key. Text ignores case, spaces and
// punctuation ("Minji park" = "Min-ji Park"); numbers may be off by 1% (weekly → monthly rounding).
function isRight(given: string, expected: string): boolean {
  const a = Number(given);
  const b = Number(expected);
  if (given.trim() !== "" && !isNaN(a) && !isNaN(b)) return Math.abs(a - b) <= Math.abs(b) * 0.01;
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}@.]/gu, "");
  return norm(given) === norm(expected);
}

function wrongFields(values: Record<string, string>, scenario: ScenarioId): string[] {
  const key = ANSWER_KEY[scenario];
  return FIELDS.map((f) => f.id).filter((id) => !isRight(values[id] ?? "", key[id]));
}

// Everything we keep from one tester: no name, no email.
function resultsData(state: TestState, lang: Lang) {
  const runs = state.runs.map((r) => ({
    version: r.mode === "assistant" ? "assistant" : "form only",
    scenario: r.scenario,
    seconds: r.log.durationSeconds,
    wrongFields: r.wrongFields,
    confidence: r.log.confidence,
    cardReopened: r.cardReopened,
    messagesSent: r.log.messagesSent,
    voiceUsed: r.log.voiceUsed,
    aiProposalsKept: r.log.aiProposalsKept,
    aiProposalsCorrected: r.log.aiProposalsCorrected,
    uncertainFlagsShown: r.log.uncertainFlagsShown,
    bulkConfirmed: r.log.bulkConfirmed,
    startedManually: r.log.startedManually,
    values: r.log.values,
  }));
  return { test: "clear-form", language: lang, finishedAt: new Date().toISOString(), runs, answers: state.answers };
}

// The text a tester can copy if sending fails: a short readable header, then the data.
function resultsText(state: TestState, lang: Lang): string {
  const summary = state.runs
    .map((r) => `${r.mode === "assistant" ? "Assistant" : "Form only"} (${r.scenario}): ${r.log.durationSeconds}s, ${r.wrongFields.length} wrong, confidence ${r.log.confidence}/7`)
    .join("\n");
  return `Clear Form test results\n${summary}\n\n${JSON.stringify(resultsData(state, lang), null, 2)}`;
}

function ScenarioCard({ lang, scenario, title }: { lang: Lang; scenario: ScenarioId; title: string }) {
  return (
    <div className="test-card">
      <p className="t-label-sm">{title}</p>
      <ul className="t-body-md">
        {SCENARIOS[lang][scenario].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

export function TestFlow({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  const [state, setState] = useState<TestState>(loadState);
  const [cardReopened, setCardReopened] = useState(0);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [sendStatus, setSendStatus] = useState<"idle" | "sending" | "failed">("idle");
  useEffect(() => { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }, [state]);

  const s = TEST_STRINGS[lang];
  const task = ORDERS[state.order][state.taskIndex];
  const update = (patch: Partial<TestState>) => setState((st) => ({ ...st, ...patch }));
  const answer = (key: keyof Answers, value: string) =>
    setState((st) => ({ ...st, answers: { ...st.answers, [key]: value } }));

  function finishTask(log: SessionLog) {
    const run: Run = { ...task, log, cardReopened, wrongFields: wrongFields(log.values, task.scenario) };
    const runs = [...state.runs.slice(0, state.taskIndex), run];
    setCardReopened(0);
    if (state.taskIndex === 0) update({ runs, step: "brief", taskIndex: 1 });
    else update({ runs, step: "questions" });
    window.scrollTo(0, 0);
  }

  async function sendResults() {
    setSendStatus("sending");
    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resultsData(state, lang)),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      update({ sent: true });
      setSendStatus("idle");
    } catch {
      setSendStatus("failed");
    }
  }

  async function copyResults(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  function downloadResults(text: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "clear-form-test-results.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (state.step === "task") {
    const taskBanner = (
      <>
        <p className="t-label-md">{s.taskOf(state.taskIndex + 1)} · {task.mode === "assistant" ? s.versionAssistant : s.versionPlain}</p>
        <details onToggle={(e) => { if (e.currentTarget.open) setCardReopened((n) => n + 1); }}>
          <summary className="t-label-sm link">{s.showCard}</summary>
          <ScenarioCard lang={lang} scenario={task.scenario} title={s.cardTitle} />
        </details>
      </>
    );
    return <App key={state.taskIndex} lang={lang} onLang={onLang} mode={task.mode} task={taskBanner} onFinish={finishTask} />;
  }

  const textarea = (key: keyof Answers, label: string) => (
    <label className="test-q">
      <span className="t-label-md">{label}</span>
      <textarea className="test-textarea t-body-md" rows={3} value={state.answers[key]} onChange={(e) => answer(key, e.target.value)} />
    </label>
  );

  const radios = (key: keyof Answers, label: string, options: string[]) => (
    <fieldset className="test-q">
      <legend className="t-label-md">{label}</legend>
      <div className="test-radios">
        {options.map((o) => (
          <label key={o} className="test-radio t-body-md">
            <input type="radio" name={key} checked={state.answers[key] === o} onChange={() => answer(key, o)} />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );

  let body;
  if (state.step === "welcome") {
    body = (
      <>
        <h1 className="t-heading-lg">{s.welcomeTitle}</h1>
        <p className="t-body-lg">{s.welcomeIntro}</p>
        <ul className="test-list t-body-md">
          {s.welcomePoints.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <div className="done__actions">
          <button type="button" className="hds-button hds-button--primary" onClick={() => update({ step: "brief" })}>{s.start}</button>
        </div>
      </>
    );
  } else if (state.step === "brief") {
    body = (
      <>
        <p className="t-label-sm accent">{s.taskOf(state.taskIndex + 1)}</p>
        <h1 className="t-heading-lg">{task.mode === "assistant" ? s.versionAssistant : s.versionPlain}</h1>
        <p className="t-body-lg">{task.mode === "assistant" ? s.briefAssistant : s.briefPlain}</p>
        <ScenarioCard lang={lang} scenario={task.scenario} title={s.cardTitle} />
        <div className="done__actions">
          <button type="button" className="hds-button hds-button--primary" onClick={() => { update({ step: "task" }); window.scrollTo(0, 0); }}>{s.readyGo}</button>
        </div>
      </>
    );
  } else if (state.step === "questions") {
    body = (
      <>
        <h1 className="t-heading-lg">{s.questionsTitle}</h1>
        {radios("prefer", s.qPrefer, [s.preferPlain, s.preferAssistant, s.preferNone])}
        {textarea("why", s.qWhy)}
        {textarea("doubt", s.qDoubt)}
        {textarea("yellow", s.qYellow)}
        <h2 className="t-heading-sm">{s.qAbout}</h2>
        {radios("age", s.qAge, s.ageRanges)}
        <label className="test-q">
          <span className="t-label-md">{s.qFirstLang}</span>
          <input className="test-input t-body-md" value={state.answers.firstLanguage} onChange={(e) => answer("firstLanguage", e.target.value)} />
        </label>
        {textarea("harder", s.qHarder)}
        <div className="done__actions">
          <button type="button" className="hds-button hds-button--primary" disabled={!state.answers.prefer} onClick={() => { update({ step: "results" }); window.scrollTo(0, 0); }}>{s.seeResults}</button>
        </div>
      </>
    );
  } else {
    const text = resultsText(state, lang);
    body = (
      <>
        <h1 className="t-heading-lg">{state.sent ? s.thanks : s.resultsTitle}</h1>
        <p className="t-body-lg">{state.sent ? s.sent : s.resultsIntro}</p>
        {!state.sent && (
          <div className="done__actions">
            <button type="button" className="hds-button hds-button--primary" disabled={sendStatus === "sending"} onClick={sendResults}>
              {sendStatus === "sending" ? s.sending : s.send}
            </button>
          </div>
        )}
        <p className="t-body-md" role="status">{sendStatus === "failed" ? s.sendFailed : ""}</p>
        {sendStatus === "failed" && (
          <>
            <div className="done__actions">
              <button type="button" className="hds-button hds-button--primary" onClick={() => copyResults(text)}>{s.copy}</button>
              <button type="button" className="hds-button hds-button--secondary" onClick={() => downloadResults(text)}>{s.download}</button>
            </div>
            <p className="t-body-md" role="status">
              {copyStatus === "copied" ? s.copied : copyStatus === "failed" ? s.copyFailed : ""}
            </p>
            <textarea className="test-textarea test-results t-body-sm" readOnly rows={10} value={text} onFocus={(e) => e.currentTarget.select()} aria-label={s.copy} />
          </>
        )}
        <button type="button" className="link t-label-sm test-restart" onClick={() => { setState(freshState()); setCopyStatus("idle"); setSendStatus("idle"); }}>{s.restartTest}</button>
      </>
    );
  }

  return (
    <LangContext.Provider value={lang}>
      <TopBar lang={lang} onLang={onLang} assistant={task.mode === "assistant"} modeLink={false} />
      <main className="done test">{body}</main>
    </LangContext.Provider>
  );
}
