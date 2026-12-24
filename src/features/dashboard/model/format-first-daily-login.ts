import type { FirstDailyLoginPresence } from "@/features/dashboard/model/first-daily-login.types";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isoDateFromLocalDate(value: Date): string {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

export function localDateFromIsoDate(value: string): Date | undefined {
  const match = ISO_DATE.exec(value);
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }
  return date;
}

export function formatFirstDailyLoginDate(value: string): string {
  const parsed = Date.parse(`${value}T00:00:00`);
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toLocaleDateString(undefined, {
    dateStyle: "medium",
  });
}

export function formatFirstDailyLoginTime(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toLocaleTimeString(undefined, {
    timeStyle: "short",
  });
}

export function formatFirstDailyLoginPlace(
  presence: FirstDailyLoginPresence
): string {
  if (presence.kind === "not_signed_in") return "—";
  return presence.geoPlace ?? "Place unavailable";
}

export function formatFirstDailyLoginStatus(
  presence: FirstDailyLoginPresence
): string {
  return presence.kind === "signed_in" ? "Signed in" : "Not signed in";
}
