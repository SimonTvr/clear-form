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

// The state of one answer: always icon + words, never colour alone.
export function StatusBadge({ status, id }: { status: Status; id?: string }) {
  const t = useT();
  return (
    <span id={id} className={`badge badge--${status} t-label-sm`}>
      <Icon name={STATUS_ICON[status]} />
      {t.status[status]}
    </span>
  );
}
