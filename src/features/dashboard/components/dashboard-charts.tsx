const chartColors = {
  blue: "var(--status-info-border-dark)",
  amber: "var(--status-warning-border-dark)",
  green: "var(--status-success-border-dark)",
  purple: "var(--status-purple-border-dark)",
  red: "var(--status-danger-border-dark)",
} as const;

type ChartEntry = {
  label: string;
  count: number;
  color: keyof typeof chartColors;
  detail?: string;
};

const counts = new Intl.NumberFormat("en-IN");

export function DashboardCategoryMix({
  label,
  entries,
}: {
  label: string;
  entries: readonly ChartEntry[];
}) {
  return (
    <figure aria-label={label} className="@container">
      <figcaption className="text-muted-foreground mb-4 text-xs">
        {label}
      </figcaption>
      <div className="flex flex-col items-center gap-6 @md:flex-row">
        <CountRing entries={entries} large />
        <dl className="w-full min-w-0 flex-1 space-y-4">
          {entries.map((entry) => (
            <div
              key={entry.label}
              className="grid grid-cols-[1fr_auto] items-center gap-x-3 border-b pb-3 last:border-0"
            >
              <dt className="flex items-center gap-2 text-sm font-medium">
                <span
                  aria-hidden
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: chartColors[entry.color] }}
                />
                {entry.label}
              </dt>
              <dd className="text-lg font-semibold tabular-nums">
                {counts.format(entry.count)}
              </dd>
              <dd className="text-muted-foreground col-span-full pl-4.5 text-xs">
                {entry.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  );
}
function CountRing({
  entries,
  large = false,
}: {
  entries: readonly ChartEntry[];
  large?: boolean;
}) {
  const total = entries.reduce((sum, item) => sum + item.count, 0);
  return (
    <div
      className={
        large ? "relative size-40 shrink-0" : "relative size-24 shrink-0"
      }
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        className="size-full -rotate-90"
        fill="none"
        strokeWidth="11"
      >
        <circle cx="50" cy="50" r="43" className="stroke-foreground/10" />
        {total > 0 &&
          entries.map((item, i) => {
            const start = entries
              .slice(0, i)
              .reduce((sum, row) => sum + row.count, 0);
            return (
              <circle
                key={item.label}
                cx="50"
                cy="50"
                r="43"
                stroke={chartColors[item.color]}
                pathLength="100"
                strokeDasharray={`${(100 * item.count) / total} 100`}
                strokeDashoffset={(-100 * start) / total}
              />
            );
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={
            large
              ? "text-3xl font-semibold tabular-nums"
              : "text-base font-semibold tabular-nums"
          }
        >
          {counts.format(total)}
        </span>
        <span className="text-muted-foreground text-xs">Total</span>
      </div>
    </div>
  );
}
export function DashboardCountDonut({
  label,
  entries,
}: {
  label: string;
  entries: readonly [ChartEntry, ChartEntry];
}) {
  return (
    <figure aria-label={label} className="flex flex-wrap items-center gap-4">
      <CountRing entries={entries} />
      <dl className="min-w-0 flex-1 space-y-2">
        {entries.map((entry) => (
          <div
            key={entry.label}
            className="flex items-center justify-between gap-2"
          >
            <dt className="flex min-w-0 items-center gap-2 text-xs">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: chartColors[entry.color] }}
              />
              {entry.label}
            </dt>
            <dd className="text-sm font-semibold tabular-nums">
              {counts.format(entry.count)}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function DashboardConversionBar({ value }: { value: string }) {
  const percent = Number(value);
  return (
    <div className="flex items-center justify-center gap-2 tabular-nums">
      <span className="w-16 shrink-0 text-right">{value}%</span>
      {Number.isFinite(percent) && (
        <div
          aria-hidden="true"
          className="bg-muted h-2 w-16 shrink-0 overflow-hidden rounded-full"
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.max(0, Math.min(percent, 100))}%`,
              backgroundColor: chartColors.blue,
            }}
          />
        </div>
      )}
    </div>
  );
}
