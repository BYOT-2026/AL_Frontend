import { describe, expect, it } from "vitest";

import {
  parseSalesOrderDetailTab,
  salesOrderDetailTabQuery,
} from "@/features/sales-order/model/sales-order-detail-tab";

describe("parseSalesOrderDetailTab", () => {
  it("defaults to details and builds query for other tabs", () => {
    expect(parseSalesOrderDetailTab(null)).toBe("details");
    expect(parseSalesOrderDetailTab("sales-cart")).toBe("sales-cart");
    expect(parseSalesOrderDetailTab("activity")).toBe("activity");
    expect(parseSalesOrderDetailTab("ledgers")).toBe("ledgers");
    expect(salesOrderDetailTabQuery("sales-cart")).toBe("?tab=sales-cart");
    expect(salesOrderDetailTabQuery("activity")).toBe("?tab=activity");
    expect(salesOrderDetailTabQuery("details")).toBe("");
    expect(
      salesOrderDetailTabQuery("activity", {
        activityId: "11111111-1111-4111-8111-111111111111",
      })
    ).toBe("?tab=activity&activityId=11111111-1111-4111-8111-111111111111");
  });
});
