const wholeRupees = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const MONEY_PATTERN = /^(\d+)(?:\.(\d{1,2}))?$/;

export function formatBudgetMoney(value: string): string {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(value.trim());
  if (!match) return value;
  const [, sign, whole, fraction] = match;
  return `${sign}₹${wholeRupees.format(BigInt(whole))}.${(fraction ?? "").padEnd(2, "0")}`;
}

function parseBudgetPaise(value: string): bigint | null {
  const match = MONEY_PATTERN.exec(value.trim());
  if (!match) return null;
  const fraction = (match[2] ?? "").padEnd(2, "0");
  return BigInt(match[1]) * BigInt(100) + BigInt(fraction);
}

function formatPaise(paise: bigint): string {
  const negative = paise < BigInt(0);
  const abs = negative ? -paise : paise;
  const whole = abs / BigInt(100);
  const fraction = (abs % BigInt(100)).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${whole}.${fraction}`;
}

/** `next − current` as a two-decimal money string. */
export function budgetMoneyDelta(next: string, current: string): string | null {
  const nextPaise = parseBudgetPaise(next);
  const currentPaise = parseBudgetPaise(current);
  if (nextPaise === null || currentPaise === null) return null;
  return formatPaise(nextPaise - currentPaise);
}

export function formatBudgetDelta(delta: string | null): string {
  if (delta === null) return "—";
  const formatted = formatBudgetMoney(delta);
  if (
    delta === "0.00" ||
    formatted.startsWith("-") ||
    formatted.startsWith("₹") === false
  ) {
    return formatted;
  }
  return `+${formatted}`;
}

export function formatBudgetDate(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toLocaleDateString(undefined, {
    dateStyle: "medium",
  });
}

export function budgetLedgerCategory(entry: {
  entryType: "allocation" | "adjustment" | "expense";
  category: string | null;
}): string {
  if (entry.entryType === "allocation") return "Budget Allocation";
  if (entry.entryType === "adjustment") return "Budget Adjustment";
  return entry.category?.trim() || "Expense";
}

export function isNegativeMoney(value: string): boolean {
  return value.trim().startsWith("-");
}

export function signedBudgetLedgerAmount(entry: {
  entryType: "allocation" | "adjustment" | "expense";
  amount: string;
}): string {
  const formatted = formatBudgetMoney(entry.amount);
  if (entry.entryType === "expense") return formatted;
  if (formatted.startsWith("-") || formatted.startsWith("₹")) {
    return formatted.startsWith("-") ? formatted : `+${formatted}`;
  }
  return formatted;
}
