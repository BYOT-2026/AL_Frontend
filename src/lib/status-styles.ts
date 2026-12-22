/**
 * Shared status badge tones — colours come from CSS tokens in styles/tokens.css.
 * Visual values match V8 exactly. Business engines are not included.
 */

import {
  MOBILE_ERP_LIST_TABLE_CLASS,
  MOBILE_ERP_USERS_TABLE_CLASS,
} from "@/lib/mobile-layout";

/** Text/icons — light `primary`, dark softer info blue (matches activity timeline headers). */
export const STATUS_INFO_ACCENT_TEXT_CLASS =
  "text-primary dark:text-[var(--status-info-fg-dark)]";

export const STATUS_TONE = {
  danger:
    "rounded-full border-0 bg-[var(--status-danger-bg)] px-2.5 py-0.5 font-medium text-[var(--status-danger-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-danger-border-dark)_30%,transparent)] dark:bg-[var(--status-danger-bg-dark)] dark:text-[var(--status-danger-fg-dark)]",
  info: "rounded-full border-0 bg-[var(--status-info-bg)] px-2.5 py-0.5 font-medium text-[var(--status-info-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-info-border-dark)_30%,transparent)] dark:bg-[var(--status-info-bg-dark)] dark:text-[var(--status-info-fg-dark)]",
  purple:
    "rounded-full border-0 bg-[var(--status-purple-bg)] px-2.5 py-0.5 font-medium text-[var(--status-purple-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-purple-border-dark)_30%,transparent)] dark:bg-[var(--status-purple-bg-dark)] dark:text-[var(--status-purple-fg-dark)]",
  success:
    "rounded-full border-0 bg-[var(--status-success-bg)] px-2.5 py-0.5 font-medium text-[var(--status-success-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-success-border-dark)_30%,transparent)] dark:bg-[var(--status-success-bg-dark)] dark:text-[var(--status-success-fg-dark)]",
  successAlt:
    "rounded-full border-0 bg-[var(--status-success-alt-bg)] px-2.5 py-0.5 font-medium text-[var(--status-success-alt-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-success-alt-border-dark)_30%,transparent)] dark:bg-[var(--status-success-alt-bg-dark)] dark:text-[var(--status-success-alt-fg-dark)]",
  warning:
    "rounded-full border-0 bg-[var(--status-warning-bg)] px-2.5 py-0.5 font-medium text-[var(--status-warning-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-warning-border-dark)_30%,transparent)] dark:bg-[var(--status-warning-bg-dark)] dark:text-[var(--status-warning-fg-dark)]",
  muted:
    "rounded-full border-0 bg-[var(--status-muted-bg)] px-2.5 py-0.5 font-medium text-[var(--status-muted-fg)] dark:bg-[var(--status-muted-bg-dark)] dark:text-[var(--status-muted-fg-dark)]",
  indigo:
    "rounded-full border-0 bg-[var(--status-indigo-bg)] px-2.5 py-0.5 font-medium text-[var(--status-indigo-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-indigo-border-dark)_30%,transparent)] dark:bg-[var(--status-indigo-bg-dark)] dark:text-[var(--status-indigo-fg-dark)]",
  /** Workflow Partial override — approved D2 */
  partial:
    "rounded-full border-0 bg-[var(--status-partial-bg)] px-2.5 py-0.5 font-medium text-[var(--status-partial-fg)] dark:bg-[var(--status-partial-bg-dark)] dark:text-[var(--status-partial-fg-dark)]",
} as const;

export type StatusTone = keyof typeof STATUS_TONE;

/** Cyan sample slip surface — V8 slip-doc-sample / demo slip cards. */
export const SLIP_SAMPLE_SURFACE_CLASS =
  "border-[color-mix(in_oklab,var(--status-slip-sample-fg)_20%,transparent)] bg-[var(--status-slip-sample-bg)] text-[var(--status-slip-sample-fg)] hover:bg-[color-mix(in_oklab,var(--status-slip-sample-bg)_80%,var(--status-slip-sample-fg)_20%)] dark:border-[color-mix(in_oklab,var(--status-slip-sample-border-dark)_45%,transparent)] dark:bg-[var(--status-slip-sample-bg-dark)] dark:text-[var(--status-slip-sample-fg-dark)] dark:hover:bg-[color-mix(in_oklab,var(--status-slip-sample-bg-dark)_85%,var(--status-slip-sample-fg-dark)_15%)]";

/** Issued / unbilled slip cards on the sales order (V8 pink DC, cyan sample, indigo regular). */
export const SLIP_KIND_CARD_CLASS = {
  dc: "border-[color-mix(in_oklab,var(--status-slip-dc-fg)_20%,transparent)] bg-[var(--status-slip-dc-bg)] text-[var(--status-slip-dc-fg)] hover:bg-[color-mix(in_oklab,var(--status-slip-dc-bg)_80%,var(--status-slip-dc-fg)_20%)] dark:border-[color-mix(in_oklab,var(--status-slip-dc-border-dark)_45%,transparent)] dark:bg-[var(--status-slip-dc-bg-dark)] dark:text-[var(--status-slip-dc-fg-dark)] dark:hover:bg-[color-mix(in_oklab,var(--status-slip-dc-bg-dark)_85%,var(--status-slip-dc-fg-dark)_15%)]",
  sample: SLIP_SAMPLE_SURFACE_CLASS,
  regular:
    "border-[color-mix(in_oklab,var(--status-indigo-fg)_20%,transparent)] bg-[var(--status-indigo-bg)] text-[var(--status-indigo-fg)] hover:bg-[color-mix(in_oklab,var(--status-indigo-bg)_80%,var(--status-indigo-fg)_20%)] dark:border-[color-mix(in_oklab,var(--status-indigo-border-dark)_45%,transparent)] dark:bg-[var(--status-indigo-bg-dark)] dark:text-[var(--status-indigo-fg-dark)] dark:hover:bg-[color-mix(in_oklab,var(--status-indigo-bg-dark)_85%,var(--status-indigo-fg-dark)_15%)]",
} as const;

export type SlipKindVisual = keyof typeof SLIP_KIND_CARD_CLASS;

/** Compact type chip for ledgers — same colours as slip cards. */
export const SLIP_KIND_BADGE_CLASS: Record<SlipKindVisual, string> = {
  dc: "rounded-full border-0 bg-[var(--status-slip-dc-bg)] px-2.5 py-0.5 font-medium text-[var(--status-slip-dc-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-slip-dc-border-dark)_30%,transparent)] dark:bg-[var(--status-slip-dc-bg-dark)] dark:text-[var(--status-slip-dc-fg-dark)]",
  sample:
    "rounded-full border-0 bg-[var(--status-slip-sample-bg)] px-2.5 py-0.5 font-medium text-[var(--status-slip-sample-fg)] dark:border dark:border-[color-mix(in_oklab,var(--status-slip-sample-border-dark)_30%,transparent)] dark:bg-[var(--status-slip-sample-bg-dark)] dark:text-[var(--status-slip-sample-fg-dark)]",
  regular: STATUS_TONE.indigo,
};

/** Create slip actions beside Unissued and Unbilled (matches V8 sales-cart-editor). */
export const SLIP_CREATE_BUTTON_CLASS = {
  regular: SLIP_KIND_CARD_CLASS.regular,
  dc: SLIP_KIND_CARD_CLASS.dc,
  sample: SLIP_SAMPLE_SURFACE_CLASS,
} as const;

/** Map a status label to a visual tone (presentation only). */
export function statusToneFor(status: string): StatusTone {
  const s = status.trim().toLowerCase();

  if (
    s === "draft" ||
    s === "lost" ||
    s === "inactive" ||
    s === "disabled" ||
    s === "over budget" ||
    s === "unpaid" ||
    s === "failure"
  ) {
    return "danger";
  }

  if (s === "confirmed") {
    return "purple";
  }

  if (s === "amended") {
    return "warning";
  }

  if (
    s === "submitted" ||
    s === "open" ||
    s === "issued" ||
    s === "in progress" ||
    s === "pending" ||
    s === "active enquiry" ||
    s === "partially allocated"
  ) {
    return "info";
  }

  if (
    s === "completed" ||
    s === "paid" ||
    s === "fully allocated" ||
    s === "active" ||
    s === "success" ||
    s === "matched" ||
    s === "within budget" ||
    s === "available" ||
    s === "saved" ||
    s === "converted"
  ) {
    return "success";
  }

  if (s === "partial" || s === "partially paid") {
    return "partial";
  }

  if (
    s === "warning" ||
    s === "low stock" ||
    s === "unmatched" ||
    s === "not saved" ||
    s === "unallocated"
  ) {
    return "warning";
  }

  if (s === "queued" || s === "purchase queue" || s === "under allocated") {
    return "indigo";
  }

  if (s === "cancelled" || s === "canceled") {
    return "muted";
  }

  return "muted";
}

/** Activity timeline follow-up status chips (Scheduled / Success / Failure). */
export function activityFollowUpStatusBadgeTone(statusLabel: string): StatusTone {
  const s = statusLabel.trim().toLowerCase();
  if (s === "scheduled") return "warning";
  if (s === "success") return statusToneFor("saved");
  if (s === "failure") return statusToneFor("draft");
  return statusToneFor(statusLabel);
}

export function statusBadgeClass(
  status: string,
  options?: { tone?: StatusTone; compact?: boolean }
): string {
  const tone = options?.tone ?? statusToneFor(status);
  const base = STATUS_TONE[tone];
  if (!options?.compact) return base;
  return base
    .replace("px-2.5", "px-2")
    .replace("py-0.5", "py-0")
    .replace("font-medium", "text-[11px] font-medium");
}

/** @deprecated Prefer ListSearchInput / .surface-search */
export const LIST_SEARCH_INPUT_CLASS =
  "border-border/60 !bg-white/50 pl-9 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl dark:!bg-white/10";

/** Wrapper — canonical `.surface-search` (frost lives on shell, not trigger). */
export const LIST_TOOLBAR_FROST_SHELL_CLASS = "surface-search";

/** Inner control — borderless like ListSearchInput’s field. */
export const LIST_TOOLBAR_FROST_TRIGGER_CLASS =
  "h-8 w-full border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent";

/** Compact status filter beside list search — only as wide as the label needs. */
export const LIST_TOOLBAR_STATUS_FILTER_SHELL_CLASS =
  "surface-search w-auto shrink-0";

export const LIST_TOOLBAR_STATUS_FILTER_TRIGGER_CLASS =
  "h-8 w-auto min-w-0 shrink-0 border-0 bg-transparent px-2 shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent";

/** Read-only remarks / reason columns in data tables (pair with `RemarksTableCell`). */
export const REMARKS_TABLE_HEAD_CLASS = "text-left";

export const REMARKS_TABLE_CELL_CLASS = "max-w-[14rem] text-left";

/** Unlabeled row index column (no ID column on the table). */
export const ERP_TABLE_SERIAL_HEAD_CLASS = "w-12 min-w-12 max-w-12";

export const ERP_TABLE_SERIAL_CELL_CLASS =
  "text-muted-foreground w-12 min-w-12 max-w-12 text-xs tabular-nums";

/** Item details column — left-aligned name + meta (tables default to center). */
export const ERP_TABLE_ITEM_DETAILS_HEAD_CLASS = "text-left";

export const ERP_TABLE_ITEM_DETAILS_CELL_CLASS = "text-left whitespace-normal";

/** Stacked item name + meta line inside ERP tables. */
export const ERP_TABLE_ITEM_DETAILS_INNER_CLASS =
  "flex min-w-0 flex-col items-start gap-0.5 text-left";

/**
 * Marker on colspan loading / empty cells. Excluded from ERP table first-column
 * left alignment (`ERP_DATA_TABLE_CLASS`, `TableCell` defaults).
 */
export const ERP_TABLE_EMPTY_CELL_CLASS = "erp-table-empty-cell";

export const EMPTY_TABLE_CELL_CLASS =
  "erp-table-empty-cell h-24 text-center text-sm text-muted-foreground";

/** Users / Roles table row actions — fixed width so Edit and View align. */
export const TABLE_ROW_ACTION_BUTTON_CLASS =
  "min-w-[4.5rem] justify-center";

/** Actions column header (no visible label). */
export const ERP_TABLE_ACTIONS_HEAD_CLASS = "w-[4.5rem] min-w-[4.5rem]";

export const GLASS_TABLE_SHELL_CLASS = "surface-table-glass";

/** Inset right panel (~¼ width) — see surfaces.css `.price-list-floating-panel`. */
export const PRICE_LIST_FLOATING_PANEL_CLASS =
  "price-list-floating-panel rounded-xl";

const ERP_TABLE_FIRST_COLUMNS_LEFT_CLASS =
  "[&_[data-slot=table-head]:first-child:not(.erp-table-empty-cell)]:text-left [&_[data-slot=table-cell]:first-child:not(.erp-table-empty-cell)]:text-left [&_[data-slot=table-head]:nth-child(2):not(.erp-table-empty-cell)]:text-left [&_[data-slot=table-cell]:nth-child(2):not(.erp-table-empty-cell)]:text-left";

export const ERP_DATA_TABLE_CLASS = `w-full min-w-[36rem] ${MOBILE_ERP_LIST_TABLE_CLASS} ${ERP_TABLE_FIRST_COLUMNS_LEFT_CLASS}`;

export const ERP_USERS_TABLE_CLASS = `w-full min-w-[44rem] ${MOBILE_ERP_USERS_TABLE_CLASS} ${ERP_TABLE_FIRST_COLUMNS_LEFT_CLASS}`;

/**
 * Glass dialog panel — same frost language as tables (light + dark).
 * Uses Tailwind bg/blur utilities (raw backdrop-filter in surfaces.css is
 * stripped by the CSS pipeline). Inset-centered — no translate.
 * Shared size for app glass modals (New User, New Role, etc.).
 */
export const GLASS_DIALOG_SHELL_CLASS =
  "border-border/60 bg-background/35 text-foreground top-0 right-0 bottom-0 left-0 mx-auto my-auto grid h-fit max-h-[min(90dvh,52rem)] w-full max-w-[calc(100%-2rem)] translate-x-0 translate-y-0 gap-4 overflow-x-hidden overflow-y-auto rounded-lg border p-4 shadow-none ring-0 backdrop-blur-md max-md:max-h-[min(92dvh,52rem)] max-md:p-3 sm:max-w-3xl";

/** Top of viewport, horizontally centered (app search, notifications bell). */
export const APP_TOP_CENTER_DIALOG_PLACEMENT_CLASS =
  "top-[calc(env(safe-area-inset-top)+1rem)] right-0 bottom-auto left-0 mx-auto my-0 translate-x-0 translate-y-0 sm:top-[calc(env(safe-area-inset-top)+1.25rem)]";

/**
 * Inset padding so focus rings (ring-3) are not clipped by overflow on dialog
 * shells or inner scroll regions. Paired with rules in globals.css.
 */
export const DIALOG_FOCUS_SCROLL_CLASS = "dialog-focus-scroll";

/** IAM create/edit modals (New user, New/Edit role) — same cap; flex + inner scroll. */
/** Capped viewport height for any dialog; pair body with {@link GLASS_IAM_DIALOG_FORM_SCROLL_CLASS}. */
export const MODAL_DIALOG_SHELL_CLASS =
  "flex min-h-0 max-h-[min(90dvh,52rem)] flex-col overflow-hidden max-md:max-h-[min(92dvh,52rem)]";

export const GLASS_IAM_DIALOG_SHELL_CLASS = `glass-iam-dialog ${GLASS_DIALOG_SHELL_CLASS} ${MODAL_DIALOG_SHELL_CLASS}`;

/** Scrollable form body — capped height; does not stretch when content is short. */
export const GLASS_IAM_DIALOG_FORM_SCROLL_CLASS = `scrollbar-hidden max-h-[calc(min(90dvh,52rem)-11rem)] min-h-0 overflow-y-auto overscroll-contain max-md:max-h-[calc(min(92dvh,52rem)-9.5rem)] ${DIALOG_FOCUS_SCROLL_CLASS}`;

/** Footer spacing below scroll body (lead / customer / supplier master forms). */
export const GLASS_IAM_DIALOG_FORM_FOOTER_CLASS = "mt-4 shrink-0 sm:justify-end";

export const ADD_ROW_ICON_BUTTON_CLASS =
  "h-7 w-7 shrink-0 rounded-md bg-[var(--action-add-bg)] text-[var(--action-add-fg)] hover:bg-[var(--action-add-bg-hover)] dark:bg-[var(--action-add-bg-dark)] dark:text-[var(--action-add-fg-dark)] dark:hover:bg-[var(--action-add-bg-hover-dark)]";
