import { describe, expect, it } from "vitest";

import { activityDocumentRoute } from "@/features/activity/model/activity-document-route";

describe("activityDocumentRoute", () => {
  it("opens a sales order activity for a sample return follow-up", () => {
    expect(
      activityDocumentRoute(
        "sales_order",
        "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
      )
    ).toBe(
      "/selling-sales-orders/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa?tab=activity&activityId=bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
    );
  });
});
