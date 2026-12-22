import { Icon, type IconName } from "./Icon";
import { useT } from "./i18n";
import type { Status } from "./types";

const STATUS_ICON: Record<Status, IconName> = {
  empty: "empty",
  confident: "dot",
  uncertain: "question",
  edited: "pencil",
  confirmed: "check",
};

// Helsinki Design System status label variant for each state.
const VARIANT: Record<Status, string> = {
  empty: "",
  confident: "hds-status-label--success",
  uncertain: "hds-status-label--alert",
  edited: "hds-status-label--info",
  confirmed: "cf-status-confirmed",
};

// The state of one answer: always icon + words, never colour alone.
export function StatusBadge({ status, id }: { status: Status; id?: string }) {
  const t = useT();
  return (
    <span id={id} className={`hds-status-label hds-status-label--with-icon ${VARIANT[status]}`}>
      <span className="hds-status-label-icon"><Icon name={STATUS_ICON[status]} size={24} /></span>
      {t.status[status]}
    </span>
  );
}
