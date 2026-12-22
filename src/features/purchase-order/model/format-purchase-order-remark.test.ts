import { describe, expect, it } from "vitest";

import { formatPurchaseOrderRemarkDateTime } from "@/features/purchase-order/model/format-purchase-order-remark";

describe("formatPurchaseOrderRemarkDateTime", () => {
  it("formats API ISO timestamps for display", () => {
    const label = formatPurchaseOrderRemarkDateTime(
      "2026-12-21T13:05:51.382969Z"
    );
    expect(label).toMatch(/21/);
    expect(label).toMatch(/Dec/);
    expect(label).toMatch(/2026/);
    expect(label).not.toContain("T");
  });
});