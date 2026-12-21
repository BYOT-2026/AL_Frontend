const SIGNED_QTY_PATTERN = /^(-?)(\d+)(?:\.(\d{1,3}))?$/;

function inventoryQtyWireString(
  qty: string | number | null | undefined
): string {
  if (qty == null) return "";
  if (typeof qty === "number") {
    if (!Number.isFinite(qty)) return "";
    return String(qty);
  }
  if (typeof qty === "string") return qty;
  return "";
}

function parseSignedQtyToMilli(
  qty: string | number | null | undefined
): bigint | null {
  const trimmed = inventoryQtyWireString(qty).trim();
  if (trimmed === "") return null;
  const match = trimmed.match(SIGNED_QTY_PATTERN);
  if (!match) return null;
  const sign = match[1] === "-" ? -BigInt(1) : BigInt(1);
  const whole = match[2];
  const fraction = (match[3] ?? "").padEnd(3, "0").slice(0, 3);
  return sign * BigInt(`${whole}${fraction}`);
}

/** `actual − system`, formatted for API qty_delta (up to 3 decimal places). */
export function inventoryQtyDelta(
  actual: string | number | null | undefined,
  system: string | number | null | undefined
): string | null {
  const actualMilli = parseSignedQtyToMilli(actual);
  const systemMilli = parseSignedQtyToMilli(system);
  if (actualMilli === null || systemMilli === null) return null;

  const deltaMilli = actualMilli - systemMilli;
  return formatMilliQty(deltaMilli);
}

export function formatMilliQty(milli: bigint): string {
  if (milli === BigInt(0)) return "0";
  const negative = milli < BigInt(0);
  const abs = negative ? -milli : milli;
  const whole = abs / BigInt(1000);
  const frac = abs % BigInt(1000);
  if (frac === BigInt(0)) {
    return negative ? `-${whole}` : `${whole}`;
  }
  const fracStr = frac.toString().padStart(3, "0").replace(/0+$/, "");
  const signedWhole = negative ? `-${whole}` : `${whole}`;
  return `${signedWhole}.${fracStr}`;
}

export function isZeroInventoryQty(
  qty: string | number | null | undefined
): boolean {
  const milli = parseSignedQtyToMilli(qty);
  return milli === BigInt(0);
}

export function isPositiveInventoryQty(
  qty: string | number | null | undefined
): boolean {
  const milli = parseSignedQtyToMilli(qty);
  return milli !== null && milli > BigInt(0);
}

/** Sum inventory qty strings without IEEE-754 rounding; returns wire-format qty or null. */
export function sumInventoryQtyStrings(
  values: readonly (string | undefined)[]
): string | null {
  let total = BigInt(0);
  let sawQty = false;
  for (const raw of values) {
    const milli = parseSignedQtyToMilli(raw ?? "");
    if (milli === null) continue;
    sawQty = true;
    total += milli;
  }
  return sawQty ? formatMilliQty(total) : null;
}

export function isNegativeInventoryQty(
  qty: string | number | null | undefined
): boolean {
  const milli = parseSignedQtyToMilli(qty);
  if (milli === null) return false;
  return milli < BigInt(0);
}

/** On-hand remaining after removing `deduct` from `onHand`. */
export function inventoryQtyAfterDeduction(
  onHand: string,
  deduct: string
): string | null {
  const onHandMilli = parseSignedQtyToMilli(onHand);
  const deductMilli = parseSignedQtyToMilli(deduct);
  if (onHandMilli === null || deductMilli === null) return null;
  return formatMilliQty(onHandMilli - deductMilli);
}

export function wouldDeductionMakeOnHandNegative(
  onHand: string,
  deduct: string
): boolean {
  const remaining = inventoryQtyAfterDeduction(onHand, deduct);
  if (remaining === null) return false;
  return isNegativeInventoryQty(remaining);
}

/** Strip minus and non-numeric input; cap fraction at three digits (no sign). */
export function sanitizePositiveInventoryQtyInput(value: string): string {
  const next = value.replace(/-/g, "").replace(/[^\d.]/g, "");
  const firstDot = next.indexOf(".");
  if (firstDot === -1) return next;
  const whole = next.slice(0, firstDot);
  const fraction = next
    .slice(firstDot + 1)
    .replace(/\./g, "")
    .slice(0, 3);
  if (next.includes(".") && fraction.length === 0 && !next.endsWith(".")) {
    return whole;
  }
  return `${whole}.${fraction}`;
}