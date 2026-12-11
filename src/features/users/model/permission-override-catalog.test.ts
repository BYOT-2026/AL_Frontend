import { describe, expect, it } from "vitest";

import { permissionOverrideCatalog } from "@/features/users/model/permission-override-catalog";

describe("permissionOverrideCatalog", () => {
  it("uses the API catalogue when present", () => {
    const catalog = [
      { key: "stock.view", description: "View stock", isVisible: true },
    ];
    expect(
      permissionOverrideCatalog(catalog, ["quotation.create"], [])
    ).toEqual(catalog);
  });

  it("falls back to role and override keys", () => {
    expect(
      permissionOverrideCatalog(undefined, ["master.view"], ["stock.adjust"])
    ).toEqual([
      { key: "master.view", description: "", isVisible: true },
      { key: "stock.adjust", description: "", isVisible: true },
    ]);
  });
});