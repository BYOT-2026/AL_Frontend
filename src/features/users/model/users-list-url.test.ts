import { describe, expect, it } from "vitest";

import {
  parseUsersListUrl,
  usersListApiStatus,
  usersListUrlPatch,
} from "@/features/users/model/users-list-url";

describe("usersListUrl", () => {
  it("defaults to active-only when status is omitted", () => {
    const state = parseUsersListUrl(new URLSearchParams());
    expect(state.statusView).toBe("active");
    expect(usersListApiStatus(state.statusView)).toBe("active");
    expect(usersListUrlPatch(state)).toBe("");
  });

  it("maps disabled and all views to API filters", () => {
    expect(usersListApiStatus("disabled")).toBe("disabled");
    expect(usersListApiStatus("all")).toBeUndefined();
  });

  it("serializes non-default status views", () => {
    expect(
      usersListUrlPatch({ page: 1, statusView: "disabled" })
    ).toBe("?status=disabled");
    expect(usersListUrlPatch({ page: 1, statusView: "all" })).toBe(
      "?status=all"
    );
  });
});