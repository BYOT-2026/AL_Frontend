import { describe, expect, it } from "vitest";

import {
  STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE,
  STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE,
  stockTransferActiveLineHasZeroQty,
  stockTransferBatchFormSchema,
  stockTransferFacilitySelectOptions,
  stockTransferLineExceedsSourceOnHand,
  stockTransferLineSchema,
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

  it("rejects zero transfer qty", () => {
    const line = {
      itemId: ITEM,
      sourceFacilityId: SOURCE,
      destinationFacilityId: DEST,
      qty: "0",
      remarks: "Zero",
      idempotencyKey: IDEM,
    };
    expect(stockTransferActiveLineHasZeroQty(line)).toBe(true);
    const built = stockTransferLineToCreateRequest(line, "10");
    expect(built.ok).toBe(false);
    if (!built.ok) {
      expect(built.message).toBe(STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE);
    }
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

describe("stockTransferFacilitySelectOptions", () => {
  const options = [
    { value: "a", label: "Warehouse 1" },
    { value: "b", label: "Warehouse 2" },
  ];

  it("excludes the other facility but keeps the current selection visible", () => {
    expect(stockTransferFacilitySelectOptions(options, "a", "b")).toEqual([
      { value: "b", label: "Warehouse 2" },
    ]);
    expect(stockTransferFacilitySelectOptions(options, "b", "a")).toEqual([
      { value: "a", label: "Warehouse 1" },
    ]);
  });

  it("includes current value even when it matches the excluded id", () => {
    expect(stockTransferFacilitySelectOptions(options, "a", "a")).toEqual(
      options
    );
  });
});

describe("stockTransferLineSchema", () => {
  it("flags zero qty on an active line", () => {
    const result = stockTransferLineSchema.safeParse({
      itemId: ITEM,
      sourceFacilityId: SOURCE,
      destinationFacilityId: DEST,
      qty: "0",
      remarks: "x",
      idempotencyKey: IDEM,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "qty")).toBe(true);
      expect(
        result.error.issues.find((i) => i.path[0] === "qty")?.message
      ).toBe(STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE);
    }
  });

  it("flags matching source and destination on both fields", () => {
    const result = stockTransferLineSchema.safeParse({
      itemId: ITEM,
      sourceFacilityId: SOURCE,
      destinationFacilityId: SOURCE,
      qty: "1",
      remarks: "x",
      idempotencyKey: IDEM,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path[0]);
      expect(paths).toContain("sourceFacilityId");
      expect(paths).toContain("destinationFacilityId");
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