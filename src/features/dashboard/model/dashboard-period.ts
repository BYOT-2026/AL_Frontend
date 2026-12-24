import { isoDateFromLocalDate } from "@/features/dashboard/model/format-first-daily-login";

export function currentDashboardFinancialYear(now: Date) {
  const year = now.getMonth() < 3 ? now.getFullYear() - 1 : now.getFullYear();
  return {
    from_date: isoDateFromLocalDate(new Date(year, 3, 1)),
    to_date: isoDateFromLocalDate(now),
    label: `FY ${year}–${String(year + 1).slice(-2)} to date`,
  };
}
