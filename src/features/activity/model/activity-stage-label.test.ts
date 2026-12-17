import { describe, expect, it } from "vitest";

import { activityCapturedStageLabel } from "@/features/activity/model/activity-stage-label";
import { activityToChainItemView } from "@/features/activity/model/activity-display";
import type { Activity } from "@/features/activity/model/activity.types";

const base = (overrides: Partial<Activity>): Activity => ({
  id: "11111111-1111-4111-8111-111111111111",
  via: "system",
  date: "2026-12-16",
  time: "16:44:00",
  remarks: "onboarded",
  type: "interaction",
  status: "success",
  documentNumber: "ENQ-26-27-010",
  referenceId: "22222222-2222-4222-8222-222222222222",
  reason: null,
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

describe("activityCapturedStageLabel", () => {
  it("uses ENQ document number instead of the current quotation screen", () => {
    expect(
      activityCapturedStageLabel(base({ reason: null }), {
        currentDocumentStageLabel: "Sales Quotation",
      })
    ).toBe("Enquiry");
  });

  it("uses reason when it names a document stage", () => {
    expect(
      activityCapturedStageLabel(
        base({ reason: "Enquiry", documentNumber: null }),
        { currentDocumentStageLabel: "Sales Quotation" }
      )
    ).toBe("Enquiry");
  });

  it("maps quotation stage tokens to sales quotation label", () => {
    expect(
      activityCapturedStageLabel(
        base({ reason: "Quotation", documentNumber: "QTN-26-27-001" }),
        { currentDocumentStageLabel: "Enquiry" }
      )
    ).toBe("Sales Quotation");
  });
});

describe("activityToChainItemView stage badge", () => {
  it("preserves enquiry stage when viewing the quotation timeline", () => {
    const view = activityToChainItemView(
      base({
        remarks: "Prudhvi onboarded by Adarsh Acharya",
        reason: null,
        documentNumber: "ENQ-26-27-010",
      }),
      null,
      { documentStageLabel: "Sales Quotation" }
    );
    expect(view.stageLabel).toBe("Enquiry");
  });
});