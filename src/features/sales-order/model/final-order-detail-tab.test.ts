import { describe, expect, it } from "vitest";

import {
  finalOrderDetailTabQuery,
  parseFinalOrderDetailTab,
} from "@/features/sales-order/model/final-order-detail-tab";

describe("final order detail tabs", () => {
  it("keeps details, billing, activity, and ledgers", () => {
    expect(parseFinalOrderDetailTab("billing")).toBe("billing");
    expect(parseFinalOrderDetailTab("timeline")).toBe("activity");
    expect(parseFinalOrderDetailTab("unknown")).toBe("details");
    expect(finalOrderDetailTabQuery("activity")).toBe("?tab=activity");
  });
});
