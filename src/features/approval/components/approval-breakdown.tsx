import {
  FilePenLine,
  PackageOpen,
  RotateCcw,
  Banknote,
  Files,
} from "lucide-react";
import type { Approval } from "../model/approval.types";
import { formatApprovalType } from "../model/approval-display";

const styles = new Map([
  [
    "edit_access",
    {
      Icon: FilePenLine,
      wash: "info",
      tone: "text-(--status-info-border-dark)",
    },
  ],
  [
    "sales_return",
    {
      Icon: RotateCcw,
      wash: "purple",
      tone: "text-(--status-purple-border-dark)",
    },
  ],
  [
    "material_return",
    {
      Icon: PackageOpen,
      wash: "warning",
      tone: "text-(--status-warning-border-dark)",
    },
  ],
  [
    "refund",
    {
      Icon: Banknote,
      wash: "success",
      tone: "text-(--status-success-border-dark)",
    },
  ],
]);

export function ApprovalBreakdown({ items }: { items: readonly Approval[] }) {
  const counts = new Map<string, number>();
  for (const { kind } of items) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  return (
    <figure aria-label="Requests shown by type" className="mb-5 space-y-3">
      <figcaption className="text-muted-foreground text-sm">
        <strong className="text-foreground mr-2 text-2xl tabular-nums">
          {items.length}
        </strong>{" "}
        {items.length === 1 ? "request shown" : "requests shown"}
      </figcaption>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
        {Array.from(counts, ([kind, count]) => {
          const { Icon, tone, wash } = styles.get(kind) ?? {
            Icon: Files,
            wash: "info",
            tone: "text-muted-foreground",
          };
          return (
            <div
              key={kind}
              data-wash={wash}
              className="border-border/60 bg-foreground/5 grid grid-cols-[1fr_auto] items-center gap-3 rounded-xl border p-3"
            >
              <dt className="flex items-center gap-2 text-sm font-medium">
                <span className={tone}>
                  <Icon aria-hidden className="size-5" />
                </span>
                {formatApprovalType(kind)}
              </dt>
              <dd className="text-xl font-semibold tabular-nums">{count}</dd>
              {!["refund", "sales_return", "edit_access"].includes(kind) && (
                <div
                  aria-hidden
                  className="bg-foreground/10 col-span-full h-1.5 overflow-hidden rounded-full"
                >
                  <div
                    className={tone + " h-full rounded-full bg-current"}
                    style={{ width: (count / items.length) * 100 + "%" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </dl>
    </figure>
  );
}
