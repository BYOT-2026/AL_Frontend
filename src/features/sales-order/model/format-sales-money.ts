const wholeRupees = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function formatSalesMoney(value: string): string {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(value);
  if (!match) return value;
  const [, sign, whole, fraction] = match;
  return `${sign}₹${wholeRupees.format(BigInt(whole))}.${(fraction ?? "").padEnd(2, "0")}`;
}
