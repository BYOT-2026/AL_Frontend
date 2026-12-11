import { describe, expect, it } from "vitest";

import {
  inventoryListApiStatus,
  inventoryPageUrlPatch,
  parseInventoryPageUrl,
  resolveInventoryPageTab,
} from "@/features/inventory/model/inventory-page-url";

const noOpsAccess = {
  canViewAdjustmentsTab: false,
  canViewTransfersTab: false,
};

const fullOpsAccess = {
  canViewAdjustmentsTab: true,
  canViewTransfersTab: true,
};

describe("resolveInventoryPageTab", () => {
  it("defaults to list for any signed-in user", () => {
    expect(
      resolveInventoryPageTab(
        parseInventoryPageUrl(new URLSearchParams()),
        noOpsAccess
      )
    ).toBe("list");
  });

  it("ignores adjustments in the URL without stock.adjust", () => {
    expect(
      resolveInventoryPageTab(
        parseInventoryPageUrl(new URLSearchParams("tab=adjustments")),
        noOpsAccess
      )
    ).toBe("list");
  });

  it("ignores transfers in the URL without stock.adjust", () => {
    expect(
      resolveInventoryPageTab(
        parseInventoryPageUrl(new URLSearchParams("tab=transfers")),
        noOpsAccess
      )
    ).toBe("list");
  });

  it("defaults list status filter to active", () => {
    expect(parseInventoryPageUrl(new URLSearchParams()).statusView).toBe(
      "active"
    );
    expect(
      parseInventoryPageUrl(new URLSearchParams("status=disabled")).statusView
    ).toBe("disabled");
    expect(inventoryPageUrlPatch({ statusView: "disabled" })).toBe(
      "?status=disabled"
    );
    expect(inventoryListApiStatus("active")).toBe("active");
    expect(inventoryListApiStatus("disabled")).toBe("disabled");
    expect(inventoryListApiStatus("all")).toBeUndefined();
    expect(
      parseInventoryPageUrl(new URLSearchParams("adj_q=store")).adjustmentsQ
    ).toBe("store");
    expect(
      inventoryPageUrlPatch({
        tab: "adjustments",
        adjustmentsQ: "correction",
      })
    ).toBe("?tab=adjustments&adj_q=correction");
    expect(
      parseInventoryPageUrl(new URLSearchParams("xfer_q=trf")).transfersQ
    ).toBe("trf");
    expect(
      inventoryPageUrlPatch({ tab: "transfers", transfersQ: "store" })
    ).toBe("?tab=transfers&xfer_q=store");
  });

  it("allows adjustments and transfers tabs when access is granted", () => {
    expect(
      resolveInventoryPageTab(
        parseInventoryPageUrl(new URLSearchParams("tab=adjustments")),
        fullOpsAccess
      )
    ).toBe("adjustments");
    expect(
      resolveInventoryPageTab(
        parseInventoryPageUrl(new URLSearchParams("tab=transfers")),
        fullOpsAccess
      )
    ).toBe("transfers");
  });
});