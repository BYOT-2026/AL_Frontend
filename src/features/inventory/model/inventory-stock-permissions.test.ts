import { describe, expect, it } from "vitest";

import {
  canAccessStockAdjustmentsTab,
  canAccessStockTransfersTab,
  canCreateStockAdjustment,
  canCreateStockTransfer,
  showInventoryStockTabGroup,
} from "@/features/inventory/model/inventory-stock-permissions";
import type { PermissionKey } from "@/lib/permissions";

function hasOnly(...keys: PermissionKey[]) {
  const set = new Set(keys);
  return (key: PermissionKey) => set.has(key);
}

describe("inventory stock permissions", () => {
  it("allows adjustments tab for stock.view or stock.adjust", () => {
    expect(canAccessStockAdjustmentsTab(hasOnly("stock.view"))).toBe(true);
    expect(canAccessStockAdjustmentsTab(hasOnly("stock.adjust"))).toBe(true);
    expect(canCreateStockAdjustment(hasOnly("stock.view"))).toBe(false);
    expect(canCreateStockAdjustment(hasOnly("stock.adjust"))).toBe(true);
  });

  it("gates transfers on stock.transfer only", () => {
    expect(canAccessStockTransfersTab(hasOnly("stock.adjust"))).toBe(false);
    expect(canAccessStockTransfersTab(hasOnly("stock.transfer"))).toBe(true);
    expect(canCreateStockTransfer(hasOnly("stock.adjust"))).toBe(false);
    expect(canCreateStockTransfer(hasOnly("stock.transfer"))).toBe(true);
  });

  it("hides tab group when user has list access only", () => {
    expect(showInventoryStockTabGroup(hasOnly())).toBe(false);
    expect(showInventoryStockTabGroup(hasOnly("master.view"))).toBe(false);
    expect(showInventoryStockTabGroup(hasOnly("stock.view"))).toBe(true);
    expect(showInventoryStockTabGroup(hasOnly("stock.transfer"))).toBe(true);
  });
});