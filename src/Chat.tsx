import { forwardRef, useEffect, useRef, useState } from "react";
import { SPEECH_LANG, type ChatMessage, type Lang } from "./types";
import { useSpeech } from "./useSpeech";

interface Props {
  messages: ChatMessage[];
  busy: boolean;
  error: string | null;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onSend: (text: string) => void;
  onVoiceUsed: () => void;
}

export const Chat = forwardRef<HTMLTextAreaElement, Props>(function Chat(
  { messages, busy, error, lang, onLangChange, onSend, onVoiceUsed },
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
      <div className="chat__top">
        <h2>Tell us about your situation</h2>
        <label className="chat__lang">
          <span className="visually-hidden">Voice language</span>
          <select value={lang} onChange={(e) => onLangChange(e.target.value as Lang)}>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="ko">한국어</option>
          </select>
        </label>
      </div>

      <ol className="chat__list" ref={listRef}>
        {messages.map((m, i) => (
          <li key={i} className={`bubble bubble--${m.role}`}>
            <span className="visually-hidden">{m.role === "user" ? "You: " : "Assistant: "}</span>
            {m.text}
          </li>
        ))}
        {busy && (
          <li className="bubble bubble--assistant bubble--busy" aria-hidden="true">
            Updating the form…
          </li>
        )}
      </ol>

      <div aria-live="polite" className="visually-hidden">
        {busy ? "Updating the form" : ""}
      </div>
      {error && (
        <p role="alert" className="chat__error">
          {error}
        </p>
      )}

      <form className="chat__form" onSubmit={submit}>
        <label htmlFor="chat-input" className="visually-hidden">
          Your message
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          rows={3}
          value={draft}
          placeholder="e.g. I live with my wife and our two kids, I work part time…"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) submit(e);
          }}
        />
        <div className="chat__buttons">
          <button
            type="button"
            className={`secondary ${speech.listening ? "is-listening" : ""}`}
            disabled={!speech.supported}
            aria-pressed={speech.listening}
            title={speech.supported ? undefined : "Voice input works in Chrome and Edge"}
            onClick={() => (speech.listening ? speech.stop() : speech.start())}
          >
            {speech.listening ? "■ Stop" : "🎤 Speak"}
          </button>
          <button type="submit" disabled={busy || !draft.trim()}>
            Send
          </button>
        </div>
        {speech.listening && <p className="chat__hint">Listening… your words appear above. Read them, then press Send.</p>}
      </form>
    </section>
  );
});
