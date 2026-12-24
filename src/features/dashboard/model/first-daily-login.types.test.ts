import { describe, expect, it } from "vitest";

import {
  firstDailyLoginListResponseSchema,
  normalizeFirstDailyLoginDay,
} from "@/features/dashboard/model/first-daily-login.types";
import {
  formatFirstDailyLoginPlace,
  formatFirstDailyLoginStatus,
  isoDateFromLocalDate,
  localDateFromIsoDate,
} from "@/features/dashboard/model/format-first-daily-login";

describe("first daily login model", () => {
  it("keeps the earliest sign-in and marks users who did not sign in", () => {
    const parsed = firstDailyLoginListResponseSchema.parse({
      date: "2026-12-24",
      items: [
        {
          user_id: "user-1",
          login: "priya",
          name: "Priya Shah",
          profile_url: "https://example.test/priya.jpg",
          first_login_at: "2026-12-24T03:45:00Z",
          geo_place: "Hyderabad",
        },
        {
          user_id: "user-2",
          login: "alex",
          name: "Alex Rep",
          first_login_at: null,
          geo_place: null,
        },
      ],
    });

    const day = normalizeFirstDailyLoginDay(parsed);
    const signedIn = day.items[0];
    const absent = day.items[1];
    expect(day.date).toBe("2026-12-24");
    expect(signedIn?.profileUrl).toBe("https://example.test/priya.jpg");
    expect(absent?.profileUrl).toBeNull();
    expect(signedIn?.presence).toEqual({
      kind: "signed_in",
      firstLoginAt: "2026-12-24T03:45:00Z",
      geoPlace: "Hyderabad",
    });
    expect(absent?.presence).toEqual({ kind: "not_signed_in" });
    if (!signedIn || !absent) {
      throw new Error("Expected both first-daily login rows");
    }
    expect(formatFirstDailyLoginStatus(signedIn.presence)).toBe("Signed in");
    expect(formatFirstDailyLoginPlace(signedIn.presence)).toBe("Hyderabad");
    expect(formatFirstDailyLoginStatus(absent.presence)).toBe("Not signed in");
  });

  it("keeps a calendar date as the same local day", () => {
    const date = new Date(2026, 11, 23);
    expect(isoDateFromLocalDate(date)).toBe("2026-12-23");
    expect(localDateFromIsoDate("2026-12-23")).toEqual(date);
    expect(localDateFromIsoDate("2026-02-31")).toBeUndefined();
  });
});
