export function amountWidths(amounts: readonly string[]) {
  if (!amounts.every((value) => /^\d+(\.\d+)?$/.test(value))) return null;
  const parts = amounts.map((value) => value.split("."));
  const precision = Math.max(
    0,
    ...parts.map(([, fraction]) => fraction?.length ?? 0)
  );
  const units = parts.map(([whole, fraction = ""]) =>
    BigInt(whole + fraction.padEnd(precision, "0"))
  );
  const max = units.reduce((a, b) => (a > b ? a : b), BigInt(1));
  return units.map((value) => {
    const digits = ((value * BigInt(10000)) / max).toString().padStart(3, "0");
    return `${digits.slice(0, -2)}.${digits.slice(-2)}%`;
  });
}
