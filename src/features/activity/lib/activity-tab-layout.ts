import { cn } from "@/lib/utils";

/** Min height for the timeline shell (empty / loading); compose stays content-sized. */
export const ACTIVITY_TAB_COLUMN_MIN_HEIGHT_CLASS = "min-h-[22rem] lg:min-h-[26rem]";

export const ACTIVITY_TAB_GRID_CLASS =
  "grid min-w-0 gap-4 lg:grid-cols-[minmax(17rem,22rem)_minmax(0,1fr)] lg:items-start";

const ACTIVITY_COMPOSE_BUTTON_BASE_CLASS = cn(
  "inline-flex min-h-0 w-full min-w-0 items-center justify-center rounded-lg border text-[11px] font-medium transition-colors",
  "disabled:pointer-events-none disabled:opacity-50"
);

/** Communication via — icon above label (two lines). */
export const ACTIVITY_COMPOSE_VIA_TOGGLE_CLASS = cn(
  ACTIVITY_COMPOSE_BUTTON_BASE_CLASS,
  "flex-col gap-1 px-1 py-2 leading-none"
);

/** Schedule / Log — icon and label on one row. */
export const ACTIVITY_COMPOSE_ACTION_BUTTON_CLASS = cn(
  ACTIVITY_COMPOSE_BUTTON_BASE_CLASS,
  "h-auto flex-row gap-1.5 px-2 py-1.5 leading-tight shadow-none !whitespace-normal"
);

/** Timeline shell — table glass clips overflow-y; chain needs visible overflow. */
export const ACTIVITY_TIMELINE_SHELL_CLASS = "overflow-y-visible overflow-x-auto";

/** Rail + padded content column (shared `--activity-rail` / `--activity-content`). */
export const ACTIVITY_TIMELINE_CHAIN_CLASS = cn(
  "relative min-w-0",
  "[--activity-rail:calc(0.75rem+2.25ch+0.25rem)]",
  "[--activity-gutter:0.625rem]",
  "[--activity-content:calc(var(--activity-rail)+var(--activity-gutter))]"
);

/** Icons and copy start one gutter past the node on the rail. */
export const ACTIVITY_TIMELINE_CONTENT_INDENT_CLASS =
  "pl-[var(--activity-content)]";

export const ACTIVITY_TIMELINE_SPINE_CLASS = cn(
  "pointer-events-none absolute inset-y-0 left-[var(--activity-rail)] w-px -translate-x-1/2 bg-primary/25",
  "dark:bg-[color-mix(in_oklab,var(--status-info-border-dark)_22%,transparent)]"
);

/** Node center on the rail (same offset math as the original `-ml-[gutter]` pattern). */
export const ACTIVITY_TIMELINE_NODE_ON_TRACK_CLASS = cn(
  "border-primary/30 bg-background absolute top-2.5 left-[calc(var(--activity-rail)-var(--activity-content))] size-2.5 rounded-full border",
  "dark:border-[color-mix(in_oklab,var(--status-info-border-dark)_38%,transparent)]",
  "-translate-x-1/2"
);

/** Pull date pills to the chain edge; month’s first letter stays on `--activity-rail`. */
export const ACTIVITY_TIMELINE_DATE_BADGE_PULL_CLASS =
  "-ml-[var(--activity-content)]";

/** Fixed-width day digits so the rail stays on the month’s first letter. */
export const ACTIVITY_TIMELINE_DATE_DAY_GRID_CLASS =
  "inline-grid grid-cols-[1.25ch_1ch] items-baseline text-inherit";

/** Timeline blue accent — light `--primary`; dark uses softer info blue (not near-white `--primary`). */
export const ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS =
  "text-primary dark:text-[var(--status-info-fg-dark)]";

/** Timeline date pill — light solid; dark frosted tint (opaque enough to mask the spine). */
export const ACTIVITY_TIMELINE_DATE_BADGE_CLASS = cn(
  "relative z-10 m-0 inline-flex w-max max-w-full items-baseline gap-1 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums tracking-tight sm:text-sm",
  ACTIVITY_TIMELINE_DATE_BADGE_PULL_CLASS,
  ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS,
  "border-border bg-background shadow-sm",
  "dark:border-[color-mix(in_oklab,var(--status-info-border-dark)_28%,transparent)]",
  "dark:bg-[color-mix(in_oklab,var(--status-info-border-dark)_14%,var(--background))] dark:shadow-none"
);

/** Stage chip — same treatment as configuration settings value badges (`secondary`). */
export const ACTIVITY_TIMELINE_STAGE_BADGE_CLASS =
  "relative z-10 h-5 max-w-full shrink-0 font-normal";