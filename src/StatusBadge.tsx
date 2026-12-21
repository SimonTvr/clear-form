import { Icon, type IconName } from "./Icon";
import type { Status } from "./types";

export const STATUS_LABEL: Record<Status, string> = {
  empty: "Not provided yet",
  confident: "From what you said",
  uncertain: "Please check",
  edited: "Typed by you",
  confirmed: "Confirmed by you",
};

const STATUS_ICON: Record<Status, IconName> = {
  empty: "empty",
  confident: "dot",
  uncertain: "question",
  edited: "pencil",
  confirmed: "check",
};

// The state of one answer: always icon + words, never colour alone.
export function StatusBadge({ status, id }: { status: Status; id?: string }) {
  return (
    <span id={id} className={`badge badge--${status} t-label-sm`}>
      <Icon name={STATUS_ICON[status]} />
      {STATUS_LABEL[status]}
    </span>
  );
}
