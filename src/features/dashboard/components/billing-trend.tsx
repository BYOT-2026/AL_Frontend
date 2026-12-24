import { useId, useState } from "react";
import { ChartNoAxesCombined, ChartColumn, ChartLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBillingTrend } from "../hooks/use-dashboard-metric";
import {
  billingPeriods,
  billingScale,
  rupees,
  type BillingPeriod,
} from "../model/billing-trend";
import { formatFirstDailyLoginDate } from "../model/format-first-daily-login";
import { cn } from "@/lib/utils";

const series = [
  {
    key: "total_billed",
    label: "Billed",
    color: "var(--status-info-border-dark)",
  },
  {
    key: "collected",
    label: "Collected",
    color: "var(--status-success-border-dark)",
  },
] as const;
const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
function periodLabel(period: BillingPeriod) {
  const first = formatFirstDailyLoginDate(period.from_date);
  return period.from_date === period.to_date
    ? first
    : first + " – " + formatFirstDailyLoginDate(period.to_date);
}

export function BillingTrend({ range }: { range: BillingPeriod }) {
  const periods = billingPeriods(range);
  const queries = useBillingTrend(periods);
  const [active, setActive] = useState(periods.length - 1);
  const [columns, setColumns] = useState(false);

  const count = periods.length;
  const snapshots = queries.flatMap((query) =>
    query.data ? [query.data] : []
  );
  if (queries.some((query) => query.isError))
    return (
      <div role="alert" className="mt-4 flex items-center gap-3 text-sm">
        Could not load billing history.
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            queries.filter((q) => q.isError).forEach((q) => void q.refetch())
          }
        >
          Retry
        </Button>
      </div>
    );
  if (snapshots.length < count)
    return (
      <div
        role="status"
        className="bg-foreground/5 mt-4 grid h-64 place-items-center rounded-xl text-sm"
      >
        Loading billing history…
      </div>
    );
  const scale = billingScale(
    series.flatMap(({ key }) => snapshots.map((data) => data[key]))
  );
  if (!scale)
    return (
      <p className="text-muted-foreground mt-4 border-t pt-4 text-sm">
        {snapshots.every((row) =>
          series.every(({ key }) => /^-?0+(\.0+)?$/.test(row[key]))
        )
          ? "No billing or collection activity for this period."
          : "Billing history unavailable."}
      </p>
    );

  return (
    <figure
      aria-label="Billing and collections"
      className="mt-5 space-y-4 border-t pt-4"
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-semibold">
          <ChartNoAxesCombined
            aria-hidden
            className="size-5 text-(--status-info-border-dark)"
          />
          Billing and collections
        </span>
        <div className="bg-foreground/5 flex rounded-lg border p-0.5">
          {(
            [
              ["Trend", ChartLine],
              ["Columns", ChartColumn],
            ] as const
          ).map(([label, Icon], i) => (
            <Button
              key={label}
              type="button"
              size="sm"
              variant={columns === Boolean(i) ? "outline" : "ghost"}
              aria-pressed={columns === Boolean(i)}
              onClick={() => setColumns(Boolean(i))}
            >
              <Icon aria-hidden />
              {label}
            </Button>
          ))}
        </div>
      </figcaption>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs tabular-nums">
        <span className="text-muted-foreground max-sm:w-full">
          {periodLabel(periods[active])}
        </span>
        {series.map(({ label, color, key }) => (
          <span key={key} className="inline-flex items-center gap-2">
            <span
              className={cn(
                "size-2.5",
                key === "total_billed" ? "rounded-full" : "rounded-sm"
              )}
              style={{ backgroundColor: color }}
            />
            {label}
            <strong>{rupees(snapshots[active][key])}</strong>
          </span>
        ))}
      </div>
      <div className="flex gap-2 pt-2 pb-10 text-xs sm:pb-7">
        <div className="text-muted-foreground flex h-44 flex-col justify-between text-right tabular-nums sm:h-52">
          {scale.ticks.map((tick, i) => (
            <span key={i} className="leading-none">
              {tick}
            </span>
          ))}
        </div>
        <div className="relative my-1.5 min-w-0 flex-1">
          <TrendPlot scale={scale} count={count} columns={columns} />
          <div className="absolute inset-0 flex">
            {periods.map((period, i) => (
              <button
                key={period.from_date}
                type="button"
                aria-pressed={active === i}
                aria-label={
                  shortDate.format(new Date(period.from_date)) +
                  ", " +
                  periodLabel(period) +
                  series
                    .map(
                      ({ label, key }) =>
                        ", " + label + " " + rupees(snapshots[i][key])
                    )
                    .join("")
                }
                onFocus={() => setActive(i)}
                onPointerEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                className={cn(
                  "focus-visible:ring-ring relative min-w-0 flex-1 cursor-pointer rounded-md focus-visible:ring-2",
                  active === i
                    ? "bg-foreground/5 text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {!columns &&
                  series.map(({ key, color }, s) => (
                    <span
                      key={key}
                      className={cn(
                        "border-background absolute left-1/2 size-2.5 -translate-1/2 border-2",
                        s ? "rounded-sm" : "rounded-full",
                        active === i && "size-3.5"
                      )}
                      style={{
                        top: scale.points[s * count + i] + "%",
                        backgroundColor: color,
                      }}
                    />
                  ))}
                <span className="absolute inset-x-0 top-full mt-2 leading-tight max-sm:mx-auto max-sm:w-min">
                  {shortDate.format(new Date(period.from_date))}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}
function TrendPlot({
  scale,
  count,
  columns,
}: {
  scale: NonNullable<ReturnType<typeof billingScale>>;
  count: number;
  columns: boolean;
}) {
  const id = useId();
  const x = (i: number) => ((i + 0.5) * 100) / count;
  return (
    <svg
      aria-hidden
      className="absolute size-full overflow-visible"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {scale.ticks.map((_, i) => (
        <path
          key={i}
          d={`M0 ${i * 25}H100`}
          stroke="currentColor"
          strokeOpacity=".15"
          strokeDasharray="4 5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <path
        d={`M0 ${scale.baseline}H100`}
        stroke="currentColor"
        strokeOpacity=".3"
        vectorEffect="non-scaling-stroke"
      />
      {series.map(({ color, key }, s) => {
        const points = scale.points.slice(s * count, (s + 1) * count);
        const line = points.map((y, i) => `${x(i)},${y}`).join(" ");
        const fill = id + key;
        return (
          <g key={key}>
            <defs>
              <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor={color} stopOpacity={columns ? 1 : 0.36} />
                <stop
                  offset="1"
                  stopColor={color}
                  stopOpacity={columns ? 0.5 : 0.02}
                />
              </linearGradient>
            </defs>
            {columns ? (
              points.map((y, i) => (
                <rect
                  key={i}
                  x={x(i) + (s ? 1 : -25) / count}
                  y={Math.min(y, scale.baseline)}
                  width={24 / count}
                  height={Math.abs(scale.baseline - y)}
                  fill={`url(#${fill})`}
                />
              ))
            ) : (
              <>
                <polygon
                  points={`${x(0)},${scale.baseline} ${line} ${x(count - 1)},${scale.baseline}`}
                  fill={`url(#${fill})`}
                />
                <polyline
                  points={line}
                  fill="none"
                  stroke={color}
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeDasharray={s ? "7 4" : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
