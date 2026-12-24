import { z } from "zod";

import type { components } from "@/lib/api-types";
import { apiIdSchema } from "@/lib/api/id";

export const firstDailyLoginResponseSchema = z.object({
  user_id: apiIdSchema,
  login: z.string(),
  name: z.string(),
  profile_url: z.string().nullish(),
  first_login_at: z.string().nullable(),
  geo_place: z.string().nullable(),
});

export const firstDailyLoginListResponseSchema = z.object({
  date: z.string(),
  items: z.array(firstDailyLoginResponseSchema),
});

export type FirstDailyLoginPresence =
  | { kind: "signed_in"; firstLoginAt: string; geoPlace: string | null }
  | { kind: "not_signed_in" };

export type FirstDailyLogin = {
  userId: string;
  login: string;
  name: string;
  profileUrl?: components["schemas"]["FirstDailyLoginResponse"]["profile_url"];
  presence: FirstDailyLoginPresence;
};

export type FirstDailyLoginDay = {
  date: string;
  items: FirstDailyLogin[];
};

export function normalizeFirstDailyLogin(
  dto: z.infer<typeof firstDailyLoginResponseSchema>
): FirstDailyLogin {
  const firstLoginAt = dto.first_login_at?.trim() ?? "";
  return {
    userId: dto.user_id,
    login: dto.login,
    name: dto.name,
    profileUrl: dto.profile_url?.trim() || null,
    presence:
      firstLoginAt === ""
        ? { kind: "not_signed_in" }
        : {
            kind: "signed_in",
            firstLoginAt,
            geoPlace: dto.geo_place?.trim() ? dto.geo_place.trim() : null,
          },
  };
}

export function normalizeFirstDailyLoginDay(
  dto: z.infer<typeof firstDailyLoginListResponseSchema>
): FirstDailyLoginDay {
  return {
    date: dto.date,
    items: dto.items.map(normalizeFirstDailyLogin),
  };
}
