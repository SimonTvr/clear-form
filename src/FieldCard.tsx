import { useRef } from "react";
import { Icon } from "./Icon";
import { StatusBadge } from "./StatusBadge";
import type { FieldDef } from "./form";
import { fieldText, useT } from "./i18n";
import { valueIsValid } from "./merge";
import type { FieldState } from "./types";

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

export function FieldCard({ field, state, showAssistant, onChange, onConfirm, onChoose, onUnlock, onAnswer }: Props) {
  const t = useT();
  const ft = fieldText(t, field);
  const inputRef = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const inputId = `field-${field.id}`;
  const statusId = `${inputId}-status`;
  const locked = state.status === "confirmed";
  const canConfirm = state.value !== "" && valueIsValid(field, state.value);
  const status = showAssistant ? state.status : "empty";

  const common = {
    id: inputId,
    ref: inputRef,
    value: state.value,
    disabled: locked,
    "aria-describedby": showAssistant ? statusId : undefined,
    className: "input t-body-md",
  };

  const action = !showAssistant || state.status === "empty" ? null : locked ? (
    <button type="button" className="btn btn--secondary btn--sm t-label-sm" onClick={onUnlock}>
      {t.change}
    </button>
  ) : (
    <button
      type="button"
      className="btn btn--primary t-label-md"
      disabled={!canConfirm}
      onClick={onConfirm}
      aria-label={t.confirmField(ft.label)}
    >
      <Icon name="check" />
      {state.status === "uncertain" ? t.yesRight : t.confirm}
    </button>
  );

  return (
    <div className={`field field--${status}`}>
      <div className="field__body">
        <div className="field__head">
          <label htmlFor={inputId} className="t-label-md">
            {ft.label}
            {ft.hint && <span className="field__hint t-body-sm"> · {ft.hint}</span>}
          </label>
          {showAssistant && <StatusBadge status={state.status} id={statusId} />}
        </div>

        <div className="field__control">
          {field.kind === "select" ? (
            <select {...common} onChange={(e) => onChange(e.target.value)}>
              <option value="">{t.choose}</option>
              {field.options!.map((o) => (
                <option key={o.value} value={o.value}>
                  {ft.option(o.value)}
                </option>
              ))}
            </select>
          ) : (
            <input
              {...common}
              type={field.kind === "number" ? "text" : field.kind}
              inputMode={field.kind === "number" ? "decimal" : undefined}
              onChange={(e) => onChange(e.target.value)}
            />
          )}
          {locked && (
            <span className="field__lock">
              <Icon name="lock" />
            </span>
          )}
        </div>

        {showAssistant && state.status === "edited" && state.aiValue && state.aiValue !== state.value && (
          <p className="field__note t-body-sm">
            {t.youChanged(field.kind === "select" ? ft.option(state.aiValue) : state.aiValue)}
          </p>
        )}
        {showAssistant && (state.status !== "uncertain" || !state.question) && (state.quote || action) && (
          <div className="field__foot">
            {state.quote && state.status !== "edited" ? (
              <p className="field__source">
                <span className="t-label-xs field__kicker">{t.fromYou}</span>
                <span className="t-quote-sm">“{state.quote}”</span>
                {field.kind === "select" && state.value && (
                  <span className="t-body-sm field__mapped">→ {ft.option(state.value)}</span>
                )}
              </p>
            ) : (
              <span />
            )}
            {action}
          </div>
        )}
        {showAssistant && state.status === "uncertain" && state.question && state.quote && (
          <p className="field__source">
            <span className="t-label-xs field__kicker">{t.fromYou}</span>
            <span className="t-quote-sm">“{state.quote}”</span>
            {field.kind === "select" && state.value && (
              <span className="t-body-sm field__mapped">→ {ft.option(state.value)}</span>
            )}
          </p>
        )}


        {showAssistant && state.status === "uncertain" && state.question && (
          <div className="field__question">
            <p className="t-body-md">{state.question}</p>
            <div className="chips">
              {quickAnswers(field, state.value).map((v) => (
                <button key={v} type="button" className="chip t-label-sm" onClick={() => onChoose(v)}>
                  {ft.option(v)}
                </button>
              ))}
              {field.options ? (
                <button type="button" className="chip chip--ghost t-label-sm" onClick={() => inputRef.current?.focus()}>
                  {t.other}
                </button>
              ) : (
                <button type="button" className="chip chip--ghost t-label-sm" onClick={onAnswer}>
                  {t.answerInChat}
                </button>
              )}
            </div>
            <div className="field__actions">{action}</div>
          </div>
        )}

      </div>
    </div>
  );
}
