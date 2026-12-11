import { describe, expect, it } from "vitest";

import {
  formatUserStatus,
  parseUserAccountStatus,
} from "@/features/users/model/format-user-status";

describe("parseUserAccountStatus", () => {
  it("maps wire values to active or disabled", () => {
    expect(parseUserAccountStatus("active")).toBe("active");
    expect(parseUserAccountStatus("disabled")).toBe("disabled");
    expect(parseUserAccountStatus("Disabled")).toBe("disabled");
    expect(parseUserAccountStatus("inactive")).toBe("disabled");
  });
});

describe("formatUserStatus", () => {
  it("title-cases known wire values", () => {
    expect(formatUserStatus("active")).toBe("Active");
    expect(formatUserStatus("disabled")).toBe("Disabled");
    expect(formatUserStatus("inactive")).toBe("Disabled");
  });

  it("treats unknown values as active for display", () => {
    expect(formatUserStatus("pending")).toBe("Active");
  });
});