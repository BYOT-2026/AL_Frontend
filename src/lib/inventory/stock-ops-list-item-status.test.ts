import { describe, expect, it } from "vitest";

import { pickItemStatusFromStockOpsListWire } from "@/lib/inventory/stock-ops-list-item-status";

describe("pickItemStatusFromStockOpsListWire", () => {
  it("reads item_status or itemStatus", () => {
    expect(
      pickItemStatusFromStockOpsListWire({ item_status: "active" })
    ).toBe("active");
    expect(
      pickItemStatusFromStockOpsListWire({ itemStatus: "disabled" })
    ).toBe("disabled");
  });

  it("reads item master status from status when not a workflow value", () => {
    expect(pickItemStatusFromStockOpsListWire({ status: "active" })).toBe(
      "active"
    );
    expect(pickItemStatusFromStockOpsListWire({ status: "inactive" })).toBe(
      "disabled"
    );
    expect(pickItemStatusFromStockOpsListWire({ status: "draft" })).toBeNull();
  });

  it("prefers item_status over status", () => {
    expect(
      pickItemStatusFromStockOpsListWire({
        item_status: "disabled",
        status: "active",
      })
    ).toBe("disabled");
  });
});