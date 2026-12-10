import { describe, expect, it } from "vitest";

import { formatUserStatus } from "@/features/users/model/format-user-status";

describe("formatUserStatus", () => {
  it("title-cases known wire values", () => {
    expect(formatUserStatus("active")).toBe("Active");
    expect(formatUserStatus("disabled")).toBe("Disabled");
  });

  it("returns unknown values unchanged", () => {
    expect(formatUserStatus("pending")).toBe("pending");
  });
});