import { describe, expect, it } from "vitest";

import {
  parseListUrlState,
  resetListUrlState,
  serializeListUrlState,
} from "@/lib/url/search-params";

describe("list URL state", () => {
  it("parses values and falls back on invalid params", () => {
    const params = new URLSearchParams(
      "q=panel&page=abc&pageSize=500&sort=name&direction=sideways"
    );
    expect(parseListUrlState(params)).toEqual({
      q: "panel",
      page: 1,
      pageSize: 100,
      sort: "name",
      direction: "asc",
    });
  });

  it("serializes omitting defaults and supports reset", () => {
    const params = serializeListUrlState({
      q: "led",
      page: 2,
      pageSize: 20,
      sort: "name",
      direction: "desc",
    });
    expect(params.toString()).toBe("q=led&page=2&sort=name&direction=desc");
    expect(resetListUrlState()).toEqual({
      q: "",
      page: 1,
      pageSize: 20,
      sort: null,
      direction: "asc",
    });
  });
});
