import { useContext, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { StatusBadge } from "./StatusBadge";
import type { FieldDef } from "./form";
import { LangContext, fieldText, useT } from "./i18n";
import { cleanValue, valueIsValid } from "./merge";
import type { FieldState, Lang } from "./types";

interface Props {
  field: FieldDef;
  state: FieldState;
  showAssistant: boolean; // false in the "form only" test condition
  onChange: (value: string) => void;
  onConfirm: () => void;
  onChoose: (value: string) => void; // quick answer: set and confirm in one tap
  onUnlock: () => void;
  onAnswer: () => void;
}

// For an uncertain choice, offer the proposed value and its closest neighbours as one-tap answers.
function quickAnswers(field: FieldDef, value: string): string[] {
  if (!field.options) return [];
  const i = field.options.findIndex((o) => o.value === value);
  if (i < 0) return [];
  const picks = [i, i + 1, i - 1].filter((k) => k >= 0 && k < field.options!.length);
  return picks.map((k) => field.options![k].value);
}

// "1991-03-12" shown the way the reader writes dates (12 mars 1991, 1991년 3월 12일…).
export function formatDate(value: string, lang: Lang): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(value));
}

// Day / month / year boxes instead of the browser date picker, whose format follows the
// browser and not the page language. Korean puts the year first.
function DateInput(props: { id: string; value: string; disabled: boolean; describedBy?: string; onChange: (v: string) => void }) {
  const lang = useContext(LangContext);
  const t = useT();
  const iso = props.value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const [parts, setParts] = useState({ d: "", m: "", y: "" });

  // Follow the value when it changes from outside (the assistant fills it in, or the form restarts).
  useEffect(() => {
    if (iso) setParts({ y: iso[1], m: String(Number(iso[2])), d: String(Number(iso[3])) });
    else if (props.value === "") setParts({ d: "", m: "", y: "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.value]);

  function set(key: "d" | "m" | "y", v: string) {
    const next = { ...parts, [key]: v.replace(/\D/g, "") };
    setParts(next);
    const complete = next.d && next.m && next.y.length === 4;
    props.onChange(complete ? `${next.y}-${next.m.padStart(2, "0")}-${next.d.padStart(2, "0")}` : `${next.y}-${next.m}-${next.d}`.replace(/^--$/, ""));
  }

  const boxes = [
    { key: "d" as const, label: t.day, size: 2 },
    { key: "m" as const, label: t.month, size: 2 },
    { key: "y" as const, label: t.year, size: 4 },
  ];
  if (lang === "ko") boxes.reverse();

  return (
    <div className="date">
      {boxes.map((b, i) => (
        <div key={b.key} className={`date__part date__part--${b.size}`}>
          <label htmlFor={i === 0 ? props.id : `${props.id}-${b.key}`} className="hds-text-input__label">
            {b.label}
          </label>
          <div className="hds-text-input__input-wrapper">
            <input
              id={i === 0 ? props.id : `${props.id}-${b.key}`}
              className="hds-text-input__input"
              inputMode="numeric"
              maxLength={b.size}
              value={parts[b.key]}
              disabled={props.disabled}
              aria-describedby={props.describedBy}
              onChange={(e) => set(b.key, e.target.value)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FieldCard({ field, state, showAssistant, onChange, onConfirm, onChoose, onUnlock, onAnswer }: Props) {
  const t = useT();
  const lang = useContext(LangContext);
  const ft = fieldText(t, field);
  const inputRef = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const [open, setOpen] = useState(false); // an empty field opened by the person to type in it
  const [left, setLeft] = useState(false); // the person has left the box once: show format errors from then on
  const inputId = `field-${field.id}`;
  const statusId = `${inputId}-status`;
  const canConfirm = state.value !== "" && valueIsValid(field, state.value);
  const shownValue =
    field.kind === "select" ? ft.option(state.value) : field.kind === "date" ? formatDate(state.value, lang) : state.value;

  // Focus the box the person just opened.
  useEffect(() => {
    if (open) document.getElementById(inputId)?.focus();
  }, [open, inputId]);

  const label = (
    <>
      {ft.label}
      {ft.hint && <span className="field__hint t-body-sm"> · {ft.hint}</span>}
    </>
  );

  // Compact rows: nothing to read yet, or nothing left to do. Keeps the eye on the fields that need work.
  if (showAssistant && state.status === "confirmed") {
    return (
      <div className="field field--row field--confirmed" id={`card-${field.id}`}>
        <span className="field__rowlabel t-label-md">{ft.label}</span>
        <span className="field__rowvalue t-body-md">{shownValue}</span>
        <StatusBadge status="confirmed" id={statusId} />
        <button type="button" className="hds-button hds-button--secondary hds-button--small" onClick={onUnlock} aria-label={`${t.change} · ${ft.label}`}>
          {t.change}
        </button>
      </div>
    );
  }
  if (showAssistant && state.status === "empty" && !open) {
    return (
      <div className="field field--row field--empty" id={`card-${field.id}`}>
        <span className="field__rowlabel t-label-md">{label}</span>
        <span className="field__rowvalue t-body-sm muted">{t.status.empty}</span>
        <button type="button" className="hds-button hds-button--secondary hds-button--small" onClick={() => setOpen(true)} aria-label={`${t.fillIn} · ${ft.label}`}>
          <Icon name="pencil" />
          {t.fillIn}
        </button>
      </div>
    );
  }

  const status = showAssistant ? state.status : "empty";
  const errorId = `${inputId}-error`;
  const showError = left && state.value !== "" && !valueIsValid(field, state.value) && field.kind !== "select";
  const describedBy = [showAssistant ? statusId : "", showError ? errorId : ""].filter(Boolean).join(" ") || undefined;
  const common = {
    id: inputId,
    ref: inputRef,
    value: state.value,
    disabled: false,
    "aria-describedby": describedBy,
    className: "hds-text-input__input",
  };

  const action =
    !showAssistant || state.status === "empty" ? null : (
      <button
        type="button"
        className="hds-button hds-button--primary"
        disabled={!canConfirm}
        onClick={onConfirm}
        aria-label={t.confirmField(ft.label)}
      >
        <Icon name="check" />
        {state.status === "uncertain" ? t.yesRight : t.confirm}
      </button>
    );

  const source = state.quote && state.status !== "edited" && (
    <p className="field__source">
      <span className="t-label-xs field__kicker">{t.fromYou}</span>
      <span className="t-quote-sm">“{state.quote}”</span>
      {field.kind === "select" && state.value && <span className="t-body-sm field__mapped">→ {ft.option(state.value)}</span>}
    </p>
  );
  const asking = showAssistant && state.status === "uncertain" && !!state.question;

  return (
    <div className={`field field--${status}`} id={`card-${field.id}`}>
      <div className="field__body">
        <div className="field__head">
          {field.kind === "date" ? (
            <span className="t-label-md" id={`${inputId}-label`}>{label}</span>
          ) : (
            <label htmlFor={inputId} className="t-label-md">
              {label}
            </label>
          )}
          {showAssistant && <StatusBadge status={state.status} id={statusId} />}
        </div>

        <div className="field__control hds-text-input">
          {field.kind === "date" ? (
            <div role="group" aria-labelledby={`${inputId}-label`} onBlur={() => setLeft(true)}>
              <DateInput id={inputId} value={state.value} disabled={false} describedBy={describedBy} onChange={onChange} />
            </div>
          ) : field.kind === "select" ? (
            <div className="hds-text-input__input-wrapper">
            <select {...common} onChange={(e) => onChange(e.target.value)}>
              <option value="">{t.choose}</option>
              {field.options!.map((o) => (
                <option key={o.value} value={o.value}>
                  {ft.option(o.value)}
                </option>
              ))}
            </select>
            </div>
          ) : (
            <div className="hds-text-input__input-wrapper">
              <input
                {...common}
                type={field.kind === "number" ? "text" : field.kind}
                inputMode={field.kind === "number" ? "decimal" : undefined}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={showError || undefined}
                onBlur={(e) => {
                  setLeft(true);
                  // Show the cleaned value ("1 550 €" becomes "1550") so the person sees what will be sent.
                  const cleaned = cleanValue(field, e.target.value);
                  if (cleaned !== e.target.value && valueIsValid(field, cleaned)) onChange(cleaned);
                }}
              />
            </div>
          )}
        </div>

        {showError && (
          <p className="field__error t-body-sm" id={errorId}>
            <Icon name="alert" /> {t.invalid[field.kind as "number" | "email" | "date" | "text"]}
          </p>
        )}

        {showAssistant && state.status === "edited" && state.aiValue && state.aiValue !== state.value && (
          <p className="field__note t-body-sm">
            {t.youChanged(field.kind === "select" ? ft.option(state.aiValue) : field.kind === "date" ? formatDate(state.aiValue, lang) : state.aiValue)}
          </p>
        )}

        {showAssistant && !asking && (source || action) && (
          <div className="field__foot">
            {source || <span />}
            {action}
          </div>
        )}

        {asking && (
          <>
            {source}
            <div className="field__question">
              <p className="t-body-md">{state.question}</p>
              <div className="chips">
                {quickAnswers(field, state.value).map((v) => (
                  <button key={v} type="button" className="hds-tag hds-tag--action" onClick={() => onChoose(v)}>
                    <span>{ft.option(v)}</span>
                  </button>
                ))}
                {field.options ? (
                  <button type="button" className="hds-tag hds-tag--action cf-tag-ghost" onClick={() => inputRef.current?.focus()}>
                    <span>{t.other}</span>
                  </button>
                ) : (
                  <button type="button" className="hds-tag hds-tag--action cf-tag-ghost" onClick={onAnswer}>
                    <span>{t.answerInChat}</span>
                  </button>
                )}
              </div>
              <div className="field__actions">{action}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
