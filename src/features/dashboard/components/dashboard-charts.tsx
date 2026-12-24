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

export function DashboardCountBars({
  label,
  entries,
}: {
  label: string;
  entries: readonly ChartEntry[];
}) {
  const max = Math.max(1, ...entries.map((entry) => entry.count));
  return (
    <figure className="space-y-3">
      <figcaption className="text-muted-foreground text-xs">{label}</figcaption>
      <dl className="space-y-3">
        {entries.map((entry) => (
          <div key={entry.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-xs font-medium">{entry.label}</dt>
              <dd className="text-sm font-semibold tabular-nums">
                {counts.format(entry.count)}
              </dd>
            </div>
            <div
              aria-hidden="true"
              className="bg-muted h-2 overflow-hidden rounded-full"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(entry.count / max) * 100}%`,
                  backgroundColor: chartColors[entry.color],
                }}
              />
            </div>
            {entry.detail && (
              <p className="text-muted-foreground text-xs">{entry.detail}</p>
            )}
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function DashboardCountDonut({
  label,
  entries,
}: {
  label: string;
  entries: readonly [ChartEntry, ChartEntry];
}) {
  const [first, second] = entries;
  const total = first.count + second.count;
  const split = total > 0 ? (first.count / total) * 100 : 0;
  return (
    <figure aria-label={label} className="flex flex-wrap items-center gap-4">
      <div
        className="bg-muted grid size-24 shrink-0 place-items-center rounded-full"
        aria-hidden="true"
        style={
          total > 0
            ? {
                backgroundImage: `conic-gradient(${chartColors[first.color]} 0 ${split}%, ${chartColors[second.color]} ${split}% 100%)`,
              }
            : undefined
        }
      >
        <div className="bg-card flex size-18 flex-col items-center justify-center rounded-full">
          <span className="text-base font-semibold tabular-nums">
            {counts.format(total)}
          </span>
          <span className="text-muted-foreground text-xs">Total</span>
        </div>
      </div>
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
    <div className="flex items-center gap-2 tabular-nums">
      <span>{value}%</span>
      {Number.isFinite(percent) && (
        <div
          aria-hidden="true"
          className="bg-muted h-2 w-16 overflow-hidden rounded-full"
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
