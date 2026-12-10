import { describe, expect, it } from "vitest";

import { permissionOverrideCatalog } from "@/features/users/model/permission-override-catalog";

describe("permissionOverrideCatalog", () => {
  it("uses the API catalogue when present", () => {
    const catalog = [{ key: "stock.view", description: "View stock" }];
    expect(
      permissionOverrideCatalog(catalog, ["quotation.create"], [])
    ).toEqual(catalog);
  });

  it("falls back to role and override keys", () => {
    expect(
      permissionOverrideCatalog(undefined, ["master.view"], ["stock.adjust"])
    ).toEqual([
      { key: "master.view", description: "" },
      { key: "stock.adjust", description: "" },
    ]);
  });
});