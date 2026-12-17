import {
  GLASS_TABLE_SHELL_CLASS,
  STATUS_INFO_ACCENT_TEXT_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

/** Min height for the timeline shell (empty / loading); compose stays content-sized. */
export const ACTIVITY_TAB_COLUMN_MIN_HEIGHT_CLASS = "min-h-[22rem] lg:min-h-[26rem]";

/** Single column on small screens; side-by-side compose + timeline from `lg`. */
export const ACTIVITY_TAB_GRID_CLASS =
  "flex min-w-0 flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start";

/**
 * Log / schedule form — sticky only beside the timeline (`lg+`).
 * On narrow viewports the tab is a single column; sticky + glass overflow would
 * let timeline cards show through / under the form while scrolling.
 */
export const ACTIVITY_COMPOSE_STICKY_CLASS = cn(
  "min-w-0 self-start w-full",
  "lg:sticky lg:z-10 lg:top-6",
  "lg:max-h-[calc(100dvh-5rem)] lg:overflow-y-auto lg:overscroll-contain"
);

/** Compose card — overrides `.surface-table-glass` vertical clip and frosted bleed. */
export const ACTIVITY_COMPOSE_PANEL_SHELL_CLASS = cn(
  GLASS_TABLE_SHELL_CLASS,
  "overflow-y-visible lg:overflow-y-auto",
  "max-md:border-border/60 max-md:bg-background max-md:backdrop-blur-none max-md:[backdrop-filter:none] max-md:[-webkit-backdrop-filter:none]",
  "dark:border-border/60 dark:bg-background dark:backdrop-blur-none dark:[backdrop-filter:none] dark:[-webkit-backdrop-filter:none]"
);

const ACTIVITY_COMPOSE_BUTTON_BASE_CLASS = cn(
  "inline-flex min-h-0 w-full min-w-0 items-center justify-center rounded-lg border font-medium transition-colors",
  "disabled:pointer-events-none disabled:opacity-50"
);

/** Communication via — icon above label (two lines). */
export const ACTIVITY_COMPOSE_VIA_TOGGLE_CLASS = cn(
  ACTIVITY_COMPOSE_BUTTON_BASE_CLASS,
  "flex-col gap-1.5 px-1.5 py-2.5 text-xs leading-none"
);

/** Schedule / Log — icon and label on one row. */
export const ACTIVITY_COMPOSE_ACTION_BUTTON_CLASS = cn(
  ACTIVITY_COMPOSE_BUTTON_BASE_CLASS,
  "h-auto flex-row gap-2 px-3 py-2 text-sm leading-snug shadow-none !whitespace-normal"
);

/** Timeline shell — table glass clips overflow-y; chain needs visible overflow. */
export const ACTIVITY_TIMELINE_SHELL_CLASS = "overflow-y-visible overflow-x-auto";

/** Timeline column shell — frosted in light; solid neutral panel in dark. */
export const ACTIVITY_TIMELINE_TABLE_SHELL_CLASS = cn(
  GLASS_TABLE_SHELL_CLASS,
  "dark:border-border/60 dark:bg-background dark:shadow-none",
  "dark:backdrop-blur-none dark:[backdrop-filter:none] dark:[-webkit-backdrop-filter:none]"
);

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

/** Node on the rail — center on the avatar / message row (`ACTIVITY_TIMELINE_MESSAGE_ROW_CLASS`). */
export const ACTIVITY_TIMELINE_NODE_ON_TRACK_CLASS = cn(
  "border-primary/30 bg-background pointer-events-none absolute top-1/2 left-[calc(var(--activity-rail)-var(--activity-content))] z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border",
  "dark:border-[color-mix(in_oklab,var(--status-info-border-dark)_38%,transparent)]"
);

/** Avatar + bubble row (timeline node is vertically centered here). */
export const ACTIVITY_TIMELINE_MESSAGE_ROW_CLASS =
  "relative flex min-w-0 w-full items-center gap-0";

/** Label + value on one row (remarks up to 100 characters). */
export const ACTIVITY_TIMELINE_LABELED_VALUE_ROW_CLASS =
  "grid min-w-0 w-full grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-2 text-sm leading-relaxed";

export const ACTIVITY_TIMELINE_LABELED_VALUE_LABEL_CLASS =
  "text-foreground/80 shrink-0 font-medium";

export const ACTIVITY_TIMELINE_LABELED_VALUE_TEXT_CLASS =
  "text-foreground/90 min-w-0 break-words [overflow-wrap:anywhere]";

/** Pull date pills to the chain edge; month’s first letter stays on `--activity-rail`. */
export const ACTIVITY_TIMELINE_DATE_BADGE_PULL_CLASS =
  "-ml-[var(--activity-content)]";

/** Fixed-width day digits so the rail stays on the month’s first letter. */
export const ACTIVITY_TIMELINE_DATE_DAY_GRID_CLASS =
  "inline-grid grid-cols-[1.25ch_1ch] items-baseline text-inherit";

/** Timeline blue accent — shared with notification bell pending state in dark mode. */
export const ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS =
  STATUS_INFO_ACCENT_TEXT_CLASS;

/** Date pills — light solid; dark keeps a subtle info tint. */
export const ACTIVITY_TIMELINE_DATE_BADGE_SURFACE_CLASS = cn(
  "border-border bg-background shadow-sm",
  "dark:border-[color-mix(in_oklab,var(--status-info-border-dark)_28%,transparent)]",
  "dark:bg-[color-mix(in_oklab,var(--status-info-border-dark)_14%,var(--background))] dark:shadow-none"
);

/** Chat record bubbles — neutral in dark (no blue glass). */
export const ACTIVITY_TIMELINE_RECORD_BUBBLE_SURFACE_CLASS = cn(
  "border-border bg-background shadow-sm",
  "dark:border-border dark:bg-background dark:shadow-none"
);

/** Timeline date pill — light solid; dark frosted tint (opaque enough to mask the spine). */
export const ACTIVITY_TIMELINE_DATE_BADGE_CLASS = cn(
  "relative z-10 m-0 inline-flex w-max max-w-full items-baseline gap-1 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums tracking-tight sm:text-sm",
  ACTIVITY_TIMELINE_DATE_BADGE_PULL_CLASS,
  ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS,
  ACTIVITY_TIMELINE_DATE_BADGE_SURFACE_CLASS
);

/** Stage chip — same treatment as configuration settings value badges (`secondary`). */
export const ACTIVITY_TIMELINE_STAGE_BADGE_CLASS =
  "relative z-10 h-5 max-w-full shrink-0 font-normal";

/** Follow-up status chips — match `Badge` / stage chip height in the timeline header. */
export const ACTIVITY_TIMELINE_STATUS_BADGE_CLASS = cn(
  ACTIVITY_TIMELINE_STAGE_BADGE_CLASS,
  "h-5 min-h-5 px-2 text-xs font-medium leading-none"
);

/** Wiggle the chat bubble when navigated from notifications (`activity-bubble-wiggle` in globals.css). */
export const ACTIVITY_TIMELINE_FOCUSED_BUBBLE_CLASS = "activity-bubble-wiggle";

/** Record body — converges with avatar on the left (no tail; overlap + flat-left radius). */
export const ACTIVITY_TIMELINE_RECORD_BUBBLE_CLASS = cn(
  ACTIVITY_TIMELINE_RECORD_BUBBLE_SURFACE_CLASS,
  "relative min-w-0 flex-1 space-y-1.5 rounded-tr-2xl rounded-br-2xl rounded-bl-lg rounded-tl-md border py-2.5 pr-3 pl-4"
);

/** Avatar sits above the bubble edge where they meet. */
export const ACTIVITY_TIMELINE_ACTOR_AVATAR_CONVERGE_CLASS =
  "relative z-10 -mr-3 shrink-0 ring-2 ring-background";

/** System (SY) actor — solid blue, white initials. */
export const ACTIVITY_TIMELINE_SYSTEM_ACTOR_FALLBACK_CLASS = cn(
  "bg-primary text-primary-foreground",
  "dark:bg-[var(--status-info-fg-dark)] dark:text-background"
);
