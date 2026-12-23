import { beforeEach, describe, expect, it, vi } from "vitest";

import { resolveActivityDocumentRoute } from "@/features/activity/api/resolve-activity-document-route";

const get = vi.fn();

vi.mock("@/lib/api/client", () => ({
  createAppApiClient: () => ({ get }),
}));

describe("resolveActivityDocumentRoute", () => {
  beforeEach(() => {
    get.mockReset();
  });

  it("uses the sales order identity returned on the activity", async () => {
    await expect(
      resolveActivityDocumentRoute({
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        referenceId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        documentNumber: "so-26-27-001",
        documentType: "sales_order",
        documentId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      })
    ).resolves.toBe(
      "/selling-sales-orders/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa?tab=activity&activityId=bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
    );
    expect(get).not.toHaveBeenCalled();
  });

  it("falls back to the sales order on the reference when identity is missing", async () => {
    get.mockResolvedValue({
      data: {
        items: [
          {
            document_type: "quotation",
            id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
            number: "qtn-26-27-001",
          },
          {
            document_type: "sales_order",
            id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            number: "so-26-27-001",
          },
        ],
      },
    });

    await expect(
      resolveActivityDocumentRoute({
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        referenceId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        documentNumber: "smp-1",
        documentType: null,
        documentId: null,
      })
    ).resolves.toBe(
      "/selling-sales-orders/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa?tab=activity&activityId=bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
    );
  });
});
