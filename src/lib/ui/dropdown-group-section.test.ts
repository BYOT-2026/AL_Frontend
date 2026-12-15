import { describe, expect, it } from "vitest";

import { dropdownGroupSectionStyles } from "@/lib/ui/dropdown-group-section";

describe("dropdownGroupSectionStyles", () => {
  it("uses primary token for sticky group titles", () => {
    const styles = dropdownGroupSectionStyles("Mocks", 0);
    expect(styles.labelClassName).toContain("text-primary");
    expect(styles.commandGroupClassName).toContain("text-primary");
  });
});