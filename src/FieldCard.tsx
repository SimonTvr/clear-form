import { optionLabel, type FieldDef } from "./form";
import { valueIsValid } from "./merge";
import type { FieldState } from "./types";

interface Props {
  field: FieldDef;
  state: FieldState;
  showAssistant: boolean; // false in the "form only" test condition
  onChange: (value: string) => void;
  onConfirm: () => void;
  onUnlock: () => void;
  onAnswer: () => void;
}

const STATUS_TEXT: Record<FieldState["status"], string> = {
  empty: "Not provided yet",
  confident: "Filled from what you said",
  uncertain: "Please check",
  edited: "Typed by you",
  confirmed: "Confirmed by you",
};

const STATUS_ICON: Record<FieldState["status"], string> = {
  empty: "○",
  confident: "●",
  uncertain: "?",
  edited: "✎",
  confirmed: "✓",
};

export function FieldCard({ field, state, showAssistant, onChange, onConfirm, onUnlock, onAnswer }: Props) {
  const inputId = `field-${field.id}`;
  const statusId = `${inputId}-status`;
  const locked = state.status === "confirmed";
  const canConfirm = state.value !== "" && valueIsValid(field, state.value);

  const input =
    field.kind === "select" ? (
      <select
        id={inputId}
        value={state.value}
        disabled={locked}
        aria-describedby={showAssistant ? statusId : undefined}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Choose…</option>
        {field.options!.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    ) : (
      <input
        id={inputId}
        type={field.kind === "number" ? "text" : field.kind}
        inputMode={field.kind === "number" ? "decimal" : undefined}
        value={state.value}
        disabled={locked}
        aria-describedby={showAssistant ? statusId : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
    );

  return (
    <div className={`field ${showAssistant ? `field--${state.status}` : ""}`}>
      <div className="field__head">
        <label htmlFor={inputId}>
          {field.label}
          {field.hint && <span className="field__hint"> · {field.hint}</span>}
        </label>
        {showAssistant && (
          <span id={statusId} className="field__status">
            <span aria-hidden="true">{STATUS_ICON[state.status]}</span> {STATUS_TEXT[state.status]}
          </span>
        )}
      </div>

      {input}

      {showAssistant && state.quote && state.status !== "edited" && (
        <p className="field__quote">
          <span className="visually-hidden">Based on your words: </span>
          <span aria-hidden="true">From you: </span>“{state.quote}”
          {field.kind === "select" && state.value && (
            <span className="field__mapped"> → {optionLabel(field, state.value)}</span>
          )}
        </p>
      )}

      {showAssistant && state.status === "uncertain" && state.question && (
        <div className="field__question">
          <p>{state.question}</p>
          <button type="button" className="link" onClick={onAnswer}>
            Answer in the chat
          </button>
        </div>
      )}

      {showAssistant && (
        <div className="field__actions">
          {locked ? (
            <button type="button" className="secondary" onClick={onUnlock}>
              Change
            </button>
          ) : (
            <button
              type="button"
              disabled={!canConfirm}
              onClick={onConfirm}
              aria-label={`Confirm ${field.label}`}
            >
              {state.status === "uncertain" ? "Yes, this is right" : "Confirm"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
