import { describe, expect, it } from "vitest";

import {
  grnsListApiStatus,
  grnsListUrlPatch,
  parseGrnsListUrl,
} from "@/features/grn/model/grns-list-url";

describe("grns-list-url", () => {
  it("defaults status to all", () => {
    const state = parseGrnsListUrl(new URLSearchParams());
    expect(state.statusView).toBe("all");
    expect(grnsListApiStatus(state.statusView)).toBeUndefined();
  });

  it("ignores amended in the URL (not a list filter)", () => {
    expect(
      parseGrnsListUrl(new URLSearchParams("status=amended")).statusView
    ).toBe("all");
  });

  it("serializes status and search", () => {
    expect(
      grnsListUrlPatch({ page: 2, q: "grn-1", statusView: "submitted" })
    ).toBe("?page=2&q=grn-1&status=submitted");
    expect(grnsListUrlPatch({ page: 1, statusView: "all" })).toBe("");
  });
});