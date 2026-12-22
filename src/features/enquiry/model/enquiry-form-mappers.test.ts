import { describe, expect, it } from "vitest";

import {
  enquiryBackupExecutiveWire,
  enquiryFormToCreateRequest,
  enquiryDetailToSubmitRequest,
  enquiryFormToSubmitRequest,
  enquiryFormValuesWithServerLineIdsFromDetail,
  resolveEnquirySubmitRequest,
  enquiryFormLinesWithPostedManualIds,
  enquiryFormToAddItemCreates,
  enquiryFormToUpdateItemsWire,
  enquiryFormToUpdateRequest,
  enquiryItemsToFormLines,
} from "@/features/enquiry/model/enquiry-form-mappers";
import type { EnquiryItem } from "@/features/enquiry/model/enquiry.types";
import { createEmptyEnquiryLine } from "@/features/enquiry/model/enquiry-form.schema";

const salesId = "22222222-2222-4222-8222-222222222222";
const backupA = "33333333-3333-4333-8333-333333333333";
const backupB = "44444444-4444-4444-8444-444444444444";

describe("enquiryBackupExecutiveWire", () => {
  it("dedupes ids, drops sales executive, and returns null when empty", () => {
    expect(
      enquiryBackupExecutiveWire([backupA, backupA, salesId], salesId)
    ).toEqual([backupA]);
    expect(enquiryBackupExecutiveWire([], salesId)).toBeNull();
  });
});

describe("enquiryFormToCreateRequest", () => {
  it("sends enquiry_date and header fields on create", () => {
    const leadId = "11111111-1111-4111-8111-111111111111";
    const body = enquiryFormToCreateRequest({
      partyValue: `lead:${leadId}`,
      mobile: "9845012345",
      partyTypeLabel: "Lead",
      salesExecutiveId: salesId,
      backupExecutiveIds: [backupA],
      referredBy: "Trade fair",
      reason: "",
      lines: [createEmptyEnquiryLine()],
    });
    expect(body.enquiry_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.lead_id).toBe(leadId);
    expect(body.customer_id).toBeNull();
    expect(body.mobile_number).toBe("9845012345");
    expect(body.sales_executive).toBe(salesId);
    expect(body.backup_executive).toEqual([backupA]);
    expect(body.referred_by).toBe("Trade fair");
  });
});

describe("enquiryFormToUpdateRequest", () => {
  it("maps backup_executive to a uuid array per OpenAPI", () => {
    const body = enquiryFormToUpdateRequest({
      partyValue: "lead:11111111-1111-4111-8111-111111111111",
      mobile: "9845012345",
      partyTypeLabel: "Lead",
      salesExecutiveId: salesId,
      backupExecutiveIds: [backupA, backupB],
      referredBy: "",
      reason: "",
      lines: [createEmptyEnquiryLine()],
    });

    expect(body.backup_executive).toEqual([backupA, backupB]);
  });
});

const lineId = "55555555-5555-4555-8555-555555555555";
const itemId = "33333333-3333-4333-8333-333333333333";
const newLineClientKey = "77777777-7777-4777-8777-777777777777";

describe("enquiryFormToUpdateItemsWire", () => {
  it("maps edited lines and removed server lines for PATCH items", () => {
    const existing: EnquiryItem[] = [
      {
        id: lineId,
        lineNumber: 1,
        extractedItemName: null,
        extractedSkuCode: null,
        extractedQty: null,
        matchedItemId: itemId,
        matchedTempItemId: null,
        qty: "1",
        matchingStatus: "matched",
        isDeleted: false,
      },
    ];

    const items = enquiryFormToUpdateItemsWire(
      {
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines: [
          {
            clientKey: "c1",
            serverLineId: lineId,
            catalogItemKey: `item:${itemId}`,
            qty: "4",
          },
        ],
      },
      existing
    );

    expect(items).toEqual([{ id: lineId, qty: "4" }]);

    const removed = enquiryFormToUpdateItemsWire(
      {
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines: [createEmptyEnquiryLine()],
      },
      existing
    );

    expect(removed).toEqual([{ id: lineId, is_deleted: true }]);
  });

  it("does not PATCH-upsert new manual item-master lines (POST instead)", () => {
    const items = enquiryFormToUpdateItemsWire(
      {
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines: [
          {
            clientKey: newLineClientKey,
            catalogItemKey: `item:${itemId}`,
            qty: "3",
          },
        ],
      },
      []
    );

    expect(items).toBeUndefined();
  });

  it("does not PATCH lines that only have a client key (POST manual lines first)", () => {
    const items = enquiryFormToUpdateItemsWire(
      {
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines: [
          {
            clientKey: newLineClientKey,
            catalogItemKey: `temp:${itemId}`,
            qty: "1",
          },
        ],
      },
      []
    );

    expect(items).toBeUndefined();
  });

  it("keeps POST-created lines when server ids are wired before PATCH", () => {
    const createdLineId = "88888888-8888-4888-8888-888888888888";
    const lines = enquiryFormLinesWithPostedManualIds(
      [
        {
          clientKey: newLineClientKey,
          catalogItemKey: `item:${itemId}`,
          qty: "3",
        },
      ],
      [{ clientKey: newLineClientKey, serverLineId: createdLineId }]
    );

    const items = enquiryFormToUpdateItemsWire(
      {
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines,
      },
      [{ id: createdLineId, lineNumber: 1, extractedItemName: null, extractedSkuCode: null, extractedQty: null, matchedItemId: itemId, matchedTempItemId: null, qty: "3", matchingStatus: "matched", isDeleted: false }]
    );

    expect(items).toBeUndefined();
  });

  it("maps new manual item-master lines to POST create bodies", () => {
    expect(
      enquiryFormToAddItemCreates({
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines: [
          {
            clientKey: newLineClientKey,
            catalogItemKey: `item:${itemId}`,
            qty: "3",
          },
        ],
      })
    ).toEqual([{ matched_item_id: itemId, qty: "3" }]);
  });

  it("maps new manual mock lines to POST create bodies", () => {
    const tempId = "66666666-6666-4666-8666-666666666666";
    expect(
      enquiryFormToAddItemCreates({
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines: [
          {
            clientKey: newLineClientKey,
            catalogItemKey: `temp:${tempId}`,
            qty: "2",
          },
        ],
      })
    ).toEqual([{ matched_temp_item_id: tempId, qty: "2" }]);
  });
});

describe("enquiryFormToUpdateRequest — line PATCH", () => {
  it("includes items on PATCH when lines changed", () => {
    const body = enquiryFormToUpdateRequest(
      {
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "Partner",
        reason: "",
        lines: [
          {
            clientKey: "c1",
            serverLineId: lineId,
            catalogItemKey: `item:${itemId}`,
            qty: "2",
          },
        ],
      },
      {
        existingItems: [
          {
            id: lineId,
            lineNumber: 1,
            extractedItemName: null,
            extractedSkuCode: null,
            extractedQty: null,
            matchedItemId: itemId,
            matchedTempItemId: null,
            qty: "1",
            matchingStatus: "matched",
            isDeleted: false,
          },
        ],
      }
    );

    expect(body.mobile_number).toBe("9845012345");
    expect(body.referred_by).toBe("Partner");
    expect(body.items).toEqual([{ id: lineId, qty: "2" }]);
  });
});

describe("enquiryItemsToFormLines", () => {
  it("maps upload response items including extracted fields", () => {
    const lines = enquiryItemsToFormLines([
      {
        id: lineId,
        lineNumber: 1,
        extractedItemName: "LED Panel 24W",
        extractedSkuCode: "SKU-1",
        extractedQty: "10",
        matchedItemId: null,
        matchedTempItemId: null,
        qty: null,
        matchingStatus: "unmatched",
        isDeleted: false,
      },
      {
        id: "66666666-6666-4666-8666-666666666666",
        lineNumber: 2,
        extractedItemName: null,
        extractedSkuCode: null,
        extractedQty: null,
        matchedItemId: itemId,
        matchedTempItemId: null,
        qty: "2.000",
        matchingStatus: "matched",
        isDeleted: false,
      },
    ]);

    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({
      serverLineId: lineId,
      qty: "10",
      extractedQty: "10",
      extractedItemName: "LED Panel 24W",
      matchingStatus: "unmatched",
    });
    expect(lines[0].catalogItemKey).toBeUndefined();
    expect(lines[1]).toMatchObject({
      catalogItemKey: `item:${itemId}`,
      qty: "2",
    });
  });
});

describe("enquiryDetailToSubmitRequest", () => {
  it("builds submit wire from persisted enquiry items", () => {
    const payload = enquiryDetailToSubmitRequest({
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      enquiryNumber: "enq-1",
      enquiryDate: "2026-01-01",
      status: "draft",
      referredBy: null,
      reason: null,
      referenceId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      refName: "Party",
      salesExecutive: salesId,
      salesExecutiveName: null,
      backupExecutiveNames: null,
      leadName: null,
      customerName: null,
      backupExecutive: null,
      leadId: null,
      customerId: null,
      mobileNumber: null,
      isPosSale: null,
      createdAt: "",
      updatedAt: "",
      items: [
        {
          id: lineId,
          lineNumber: 1,
          extractedItemName: null,
          extractedSkuCode: null,
          extractedQty: null,
          matchedItemId: itemId,
          matchedTempItemId: null,
          qty: "4",
          matchingStatus: "matched",
          isDeleted: false,
        },
      ],
      mediaFiles: [],
    });

    expect(payload.items).toEqual([
      {
        id: lineId,
        matched_item_id: itemId,
        matched_temp_item_id: null,
        qty: "4",
      },
    ]);
  });
});

describe("resolveEnquirySubmitRequest", () => {
  it("prefers validated form lines over persisted detail", () => {
    const line = createEmptyEnquiryLine();
    const detail = {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      enquiryNumber: "enq-1",
      enquiryDate: "2026-01-01",
      status: "draft",
      referredBy: null,
      reason: null,
      referenceId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      refName: "Party",
      salesExecutive: salesId,
      salesExecutiveName: null,
      backupExecutiveNames: null,
      leadName: null,
      customerName: null,
      backupExecutive: null,
      leadId: null,
      customerId: null,
      mobileNumber: null,
      isPosSale: null,
      createdAt: "",
      updatedAt: "",
      items: [
        {
          id: lineId,
          lineNumber: 1,
          extractedItemName: null,
          extractedSkuCode: null,
          extractedQty: null,
          matchedItemId: itemId,
          matchedTempItemId: null,
          qty: "2",
          matchingStatus: "matched",
          isDeleted: false,
        },
      ],
      mediaFiles: [],
    } satisfies Parameters<typeof enquiryDetailToSubmitRequest>[0];

    const payload = resolveEnquirySubmitRequest(detail, {
      partyValue: "lead:11111111-1111-4111-8111-111111111111",
      mobile: "9845012345",
      partyTypeLabel: "Lead",
      salesExecutiveId: salesId,
      backupExecutiveIds: [],
      referredBy: "",
      reason: "",
      lines: [
        {
          ...line,
          serverLineId: lineId,
          catalogItemKey: `item:${itemId}`,
          qty: "99",
        },
      ],
    });

    expect(payload.items[0]?.qty).toBe("99");
  });
});

describe("enquiryFormValuesWithServerLineIdsFromDetail", () => {
  it("attaches server line ids after save for new manual rows", () => {
    const line = createEmptyEnquiryLine();
    const merged = enquiryFormValuesWithServerLineIdsFromDetail(
      {
        partyValue: "lead:11111111-1111-4111-8111-111111111111",
        mobile: "9845012345",
        partyTypeLabel: "Lead",
        salesExecutiveId: salesId,
        backupExecutiveIds: [],
        referredBy: "",
        reason: "",
        lines: [
          {
            ...line,
            catalogItemKey: `item:${itemId}`,
            qty: "4",
          },
        ],
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        enquiryNumber: "enq-1",
        enquiryDate: "2026-01-01",
        status: "draft",
        referredBy: null,
        reason: null,
        referenceId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        refName: "Party",
        salesExecutive: salesId,
        salesExecutiveName: null,
        backupExecutiveNames: null,
        leadName: null,
        customerName: null,
        backupExecutive: null,
        leadId: "11111111-1111-4111-8111-111111111111",
        customerId: null,
        mobileNumber: "9845012345",
        isPosSale: null,
        createdAt: "",
        updatedAt: "",
        items: [
          {
            id: lineId,
            lineNumber: 1,
            extractedItemName: null,
            extractedSkuCode: null,
            extractedQty: null,
            matchedItemId: itemId,
            matchedTempItemId: null,
            qty: "4",
            matchingStatus: "matched",
            isDeleted: false,
          },
        ],
        mediaFiles: [],
      }
    );

    expect(merged.lines[0].serverLineId).toBe(lineId);
    const payload = enquiryFormToSubmitRequest(merged);
    expect(payload.items).toHaveLength(1);
  });
});

describe("enquiryFormToSubmitRequest", () => {
  it("maps catalog item keys to wire payload", () => {
    const line = createEmptyEnquiryLine();
    const payload = enquiryFormToSubmitRequest({
      partyValue: "lead:11111111-1111-4111-8111-111111111111",
      mobile: "9845012345",
      partyTypeLabel: "Lead",
      salesExecutiveId: salesId,
      backupExecutiveIds: [],
      referredBy: "",
      reason: "",
      lines: [
        {
          ...line,
          serverLineId: lineId,
          catalogItemKey: `item:${itemId}`,
          qty: "4",
        },
      ],
    });

    expect(payload.items).toEqual([
      {
        id: lineId,
        matched_item_id: "33333333-3333-4333-8333-333333333333",
        matched_temp_item_id: null,
        qty: "4",
      },
    ]);
  });
});