import { describe, expect, it } from "vitest";

import {
  STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE,
  stockTransferBatchFormSchema,
  stockTransferLineExceedsSourceOnHand,
  stockTransferLineToCreateRequest,
} from "@/features/stock-transfer/model/stock-transfer-batch.schema";

const IDEM = "transfer-idem-1";
const ITEM = "22222222-2222-4222-8222-222222222222";
const SOURCE = "11111111-1111-4111-8111-111111111111";
const DEST = "33333333-3333-4333-8333-333333333333";

describe("stockTransferLineToCreateRequest", () => {
  it("builds create request with idempotency key", () => {
    const built = stockTransferLineToCreateRequest(
      {
        itemId: ITEM,
        sourceFacilityId: SOURCE,
        destinationFacilityId: DEST,
        qty: "4",
        remarks: "Restock store",
        idempotencyKey: IDEM,
      },
      "10"
    );
    expect(built.ok).toBe(true);
    if (built.ok) {
      expect(built.request.qty).toBe("4");
      expect(built.request.idempotency_key).toBe(IDEM);
      expect(built.request.source_facility_id).toBe(SOURCE);
      expect(built.request.destination_facility_id).toBe(DEST);
    }
  });

  it("rejects matching source and destination", () => {
    const built = stockTransferLineToCreateRequest(
      {
        itemId: ITEM,
        sourceFacilityId: SOURCE,
        destinationFacilityId: SOURCE,
        qty: "1",
        remarks: "Invalid",
        idempotencyKey: IDEM,
      },
      "10"
    );
    expect(built.ok).toBe(false);
  });

  it("rejects transfer qty greater than source on hand", () => {
    const line = {
      itemId: ITEM,
      sourceFacilityId: SOURCE,
      destinationFacilityId: DEST,
      qty: "6",
      remarks: "Too much",
      idempotencyKey: IDEM,
    };
    expect(stockTransferLineExceedsSourceOnHand(line, "5")).toBe(true);
    const built = stockTransferLineToCreateRequest(line, "5");
    expect(built.ok).toBe(false);
    if (!built.ok) {
      expect(built.message).toBe(STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE);
    }
  });
});

describe("stockTransferBatchFormSchema", () => {
  it("requires at least one line", () => {
    const result = stockTransferBatchFormSchema.safeParse({
      lines: [
        {
          itemId: "",
          sourceFacilityId: "",
          destinationFacilityId: "",
          qty: "",
          remarks: "",
          idempotencyKey: IDEM,
        },
      ],
    });
    expect(result.success).toBe(false);
  });
});