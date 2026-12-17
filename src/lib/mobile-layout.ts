/**
 * Layout tweaks for narrow viewports (~iPhone 16 / 393px logical width).
 * Use only `max-md:` (767px) so `md+` desktop layouts stay unchanged.
 */

import { cn } from "@/lib/utils";

/**
 * `table-fixed` + % column widths crush cells on narrow viewports — use auto layout
 * and `w-max` so `min-w-*` on columns drive horizontal scroll (desktop unchanged).
 */
export const MOBILE_ERP_LINE_TABLE_SCROLL_CLASS =
  "max-md:table-auto max-md:w-max";

/** Undo fixed `%` / `w-*` column widths on mobile so cell `min-w-*` applies. */
export const MOBILE_ERP_LINE_COL_CLASS = "max-md:w-auto max-md:max-w-none";

/** Horizontal scroll shells (touch momentum). */
export const MOBILE_ERP_TABLE_SHELL_SCROLL_CLASS =
  "max-md:overscroll-x-contain [-webkit-overflow-scrolling:touch]";

/** List / standard ERP tables (`min-w-[36rem]` desktop). */
export const MOBILE_ERP_LIST_TABLE_CLASS = cn(
  MOBILE_ERP_LINE_TABLE_SCROLL_CLASS,
  "max-md:min-w-[36rem]"
);

/** Users list (`min-w-[44rem]` desktop). */
export const MOBILE_ERP_USERS_TABLE_CLASS = cn(
  MOBILE_ERP_LINE_TABLE_SCROLL_CLASS,
  "max-md:min-w-[44rem]"
);

/**
 * Document line grids using `table-fixed` on desktop — keep full min width on mobile.
 */
export function erpFixedLineTableClass(mobileMinRem: number) {
  return cn(
    "table-fixed",
    `min-w-[${mobileMinRem}rem]`,
    MOBILE_ERP_LINE_TABLE_SCROLL_CLASS,
    `max-md:min-w-[${mobileMinRem}rem]`
  );
}