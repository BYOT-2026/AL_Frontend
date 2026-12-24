export type BillingPeriod = { from_date: string; to_date: string };
const day = 86400000;
export function billingPeriods({ from_date, to_date }: BillingPeriod) {
  const start = Date.parse(from_date);
  const days = 1 + (Date.parse(to_date) - start) / day;
  const count = Math.min(6, days);
  const boundary = (i: number) => Math.floor((i * days) / count);
  const date = (offset: number) =>
    new Date(start + offset * day).toISOString().slice(0, 10);
  return Array.from({ length: count }, (_, i) => ({
    from_date: date(boundary(i)),
    to_date: date(boundary(i + 1) - 1),
  }));
}

const digits = new Intl.NumberFormat("en-IN");
export function rupees(value: string) {
  return "₹" + value.replace(/\d+/, (whole) => digits.format(BigInt(whole)));
}

function paise(value: string) {
  const [whole, fraction = ""] = value.replace(/^-/, "").split(".");
  const amount = BigInt(whole + fraction.padEnd(2, "0"));
  return value.startsWith("-") ? -amount : amount;
}

export function billingScale(values: string[]) {
  if (!values.every((v) => /^-?\d+(\.\d{1,2})?$/.test(v))) return null;
  const amounts = values.map(paise);
  const zero = BigInt(0);
  const min = amounts.reduce((a, b) => (a < b ? a : b), zero);
  const peak = amounts.reduce((a, b) => (a > b ? a : b), zero);
  if (peak === min) return null;
  const four = BigInt(4);
  const rawStep = (peak - min + BigInt(3)) / four;
  const unit = BigInt(
    "1" + "0".repeat(Math.max(0, rawStep.toString().length - 2))
  );
  const step = ((rawStep + unit - BigInt(1)) / unit) * unit;
  const range = step * four;
  const max = min + range;
  const position = (value: bigint) =>
    Number(((max - value) * BigInt(10000)) / range) / 100;
  const ticks = Array.from(
    { length: 5 },
    (_, i) => max - (range * BigInt(i)) / BigInt(4)
  );
  return {
    baseline: position(zero),
    points: amounts.map(position),
    ticks: ticks.map((t) => {
      const abs = t < zero ? -t : t;
      return (
        (t < zero ? "−" : "") +
        "₹" +
        digits.format(abs / BigInt(100)) +
        (abs % BigInt(100) !== zero
          ? "." + (abs % BigInt(100)).toString().padStart(2, "0")
          : "")
      );
    }),
  };
}
