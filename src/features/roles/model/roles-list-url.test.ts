import { describe, expect, it } from "vitest";

import {
  parseRolesListUrl,
  rolesListUrlPatch,
} from "@/features/roles/model/roles-list-url";

describe("rolesListUrl", () => {
  it("defaults to active-only when status is omitted", () => {
    const state = parseRolesListUrl(new URLSearchParams());
    expect(state.statusView).toBe("active");
    expect(rolesListUrlPatch(state)).toBe("");
  });

  it("serializes non-default status views", () => {
    expect(rolesListUrlPatch({ statusView: "disabled" })).toBe(
      "?status=disabled"
    );
    expect(rolesListUrlPatch({ statusView: "all" })).toBe("?status=all");
  });
});