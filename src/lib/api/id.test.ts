import { describe, expect, it } from "vitest";

import { apiIdSchema } from "@/lib/api/id";

describe("apiIdSchema", () => {
  it("coerces numeric ids to strings", () => {
    expect(apiIdSchema.parse(42)).toBe("42");
  });

  it("keeps string ids", () => {
    expect(apiIdSchema.parse("01a25a24-2195-7e2b-9b79-ed8461cc7728")).toBe(
      "01a25a24-2195-7e2b-9b79-ed8461cc7728"
    );
  });
});