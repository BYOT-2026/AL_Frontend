import { describe, expect, it } from "vitest";

import { displayTextOrEmDash } from "@/lib/display-field";

describe("displayTextOrEmDash", () => {
  it("returns em dash for empty values", () => {
    expect(displayTextOrEmDash("")).toBe("—");
    expect(displayTextOrEmDash("   ")).toBe("—");
    expect(displayTextOrEmDash(null)).toBe("—");
  });

  it("returns trimmed text when present", () => {
    expect(displayTextOrEmDash("  Acme  ")).toBe("Acme");
  });
});