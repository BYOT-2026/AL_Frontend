import { describe, expect, it } from "vitest";

import { INDIAN_STATES, PARTY_COUNTRIES } from "@/lib/geo/india";
import {
  DEFAULT_PARTY_COUNTRY_SETTING_VALUES,
  DEFAULT_PARTY_STATE_SETTING_VALUES,
} from "@/lib/settings/party-geo-setting";

describe("party geo setting defaults", () => {
  it("matches former hardcoded country list", () => {
    expect(DEFAULT_PARTY_COUNTRY_SETTING_VALUES).toEqual([...PARTY_COUNTRIES]);
  });

  it("matches former hardcoded state list plus Other", () => {
    expect(DEFAULT_PARTY_STATE_SETTING_VALUES).toHaveLength(
      INDIAN_STATES.length + 1
    );
    expect(DEFAULT_PARTY_STATE_SETTING_VALUES.at(-1)).toBe("Other");
    for (const state of INDIAN_STATES) {
      expect(DEFAULT_PARTY_STATE_SETTING_VALUES).toContain(state);
    }
  });
});