import { describe, expect, it } from "vitest";

import {
  batchNosForQueueRow,
  buildPurchaseListBatchLookup,
} from "@/features/purchase-list/model/purchase-queue-batch-lookup";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

const submitted = (id: string, batchNo: string): PurchaseListItem => ({
  id,
  itemId: "item-1",
  itemCode: null,
  itemName: null,
  uom: "Nos",
  sourceType: "Sales Order",
  state: "Submitted",
  requiredQty: "1",
  requestedQty: "1",
  plant: "",
  outstandingSoQty: null,
  availableStock: null,
  pendingQty: null,
  allocatedQty: null,
  reservedQty: null,
  cancelledQty: null,
  reconciledQty: null,
  itemStatus: null,
  batchNo,
  submittedAt: null,
  manuallyEdited: false,
  customerName: null,
  salesExecutiveName: null,
  createdByName: null,
  salesOrders: [],
  poAllocations: [],
});

describe("purchase queue batch lookup", () => {
  it("maps row ids to batch numbers and dedupes per queue row", () => {
    const lookup = buildPurchaseListBatchLookup([
      submitted("row-a", "plb-26-27-001"),
      submitted("row-b", "plb-26-27-001"),
      submitted("row-c", "plb-26-27-002"),
    ]);

    expect(batchNosForQueueRow(["row-a", "row-b"], lookup)).toEqual([
      "plb-26-27-001",
    ]);
    expect(batchNosForQueueRow(["row-a", "row-c"], lookup)).toEqual([
      "plb-26-27-001",
      "plb-26-27-002",
    ]);
  });
});