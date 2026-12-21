import { forwardRef, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { SPEECH_LANG, type ChatMessage, type Lang, type Status } from "./types";
import { useSpeech } from "./useSpeech";

export interface Source {
  quote: string;
  status: Status;
}

interface Props {
  messages: ChatMessage[];
  sources: Source[]; // the person's words used in the form, underlined in their field's colour
  busy: boolean;
  error: string | null;
  lang: Lang;
  onSend: (text: string) => void;
  onVoiceUsed: () => void;
}

// Splits a message into plain text and the phrases the form relies on.
function highlight(text: string, sources: Source[]) {
  const lower = text.toLowerCase();
  const ranges: { start: number; end: number; status: Status }[] = [];
  for (const s of sources) {
    const start = lower.indexOf(s.quote.toLowerCase());
    if (start < 0) continue;
    const end = start + s.quote.length;
    if (ranges.some((r) => start < r.end && end > r.start)) continue; // skip overlaps
    ranges.push({ start, end, status: s.status });
  }
  ranges.sort((a, b) => a.start - b.start);
  const parts: React.ReactNode[] = [];
  let pos = 0;
  ranges.forEach((r, i) => {
    if (r.start > pos) parts.push(text.slice(pos, r.start));
    parts.push(
      <mark key={i} className={`source source--${r.status}`}>
        {text.slice(r.start, r.end)}
      </mark>,
    );
    pos = r.end;
  });
  parts.push(text.slice(pos));
  return parts;
}

export const Chat = forwardRef<HTMLTextAreaElement, Props>(function Chat(
  { messages, sources, busy, error, lang, onSend, onVoiceUsed },
  inputRef,
) {
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const speech = useSpeech(SPEECH_LANG[lang], (text) => {
    onVoiceUsed();
    setDraft((d) => (d ? `${d} ${text}` : text));
  });

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: "end" });
  }, [messages.length, busy]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    speech.stop();
    onSend(text);
    setDraft("");
  }

  return (
    <section className="chat" aria-label="Conversation with the assistant">
      <header className="chat__head">
        <h2 className="t-heading-sm">Tell me about your situation</h2>
        <p className="t-body-sm muted">In your own words, by text or voice. I fill in the form; you check every answer.</p>
      </header>

      <ol className="chat__list" ref={listRef}>
        {messages.map((m, i) => (
          <li key={i} className={`bubble bubble--${m.role} t-body-md`}>
            <span className="visually-hidden">{m.role === "user" ? "You: " : "Assistant: "}</span>
            {m.role === "user" ? highlight(m.text, sources) : m.text}
          </li>
        ))}
        {busy && (
          <li className="bubble bubble--thinking t-quote-sm" aria-hidden="true">
            Reading what you said…
          </li>
        )}
      </ol>

      <div aria-live="polite" className="visually-hidden">
        {busy ? "Updating the form" : ""}
      </div>

      <div className="chat__foot">
        {error && (
          <p role="alert" className="alert t-body-sm">
            <Icon name="alert" />
            <span>{error}</span>
          </p>
        )}
        <form className={`composer ${speech.listening ? "composer--listening" : ""}`} onSubmit={submit}>
          <label htmlFor="chat-input" className="visually-hidden">
            Your message
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={3}
            className="t-body-md"
            value={draft}
            placeholder="e.g. I live with my wife and her son, I work part time…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) submit(e);
            }}
          />
          <div className="composer__controls">
            <button
              type="button"
              className={`voice t-label-sm ${speech.listening ? "voice--on" : ""}`}
              disabled={!speech.supported}
              aria-pressed={speech.listening}
              title={speech.supported ? undefined : "Voice input works in Chrome and Edge"}
              onClick={() => (speech.listening ? speech.stop() : speech.start())}
            >
              <Icon name="mic" />
              {speech.listening ? "Listening · tap to stop" : "Speak"}
              {speech.listening && (
                <span className="level" aria-hidden="true">
                  <i /><i /><i /><i /><i />
                </span>
              )}
            </button>
            <button type="submit" className="send" disabled={busy || !draft.trim()} aria-label="Send">
              <Icon name="send" />
            </button>
          </div>
        </form>
        {speech.listening && (
          <p className="t-body-sm muted">Your words appear above. Read them, then send.</p>
        )}
      </div>
    </section>
  );
});
