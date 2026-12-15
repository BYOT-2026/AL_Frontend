import { describe, expect, it } from "vitest";

import { ACTIVITY_CHAIN_KIND_ICON } from "@/features/activity/model/activity.constants";
import {
  activityFollowUpAwaitingOutcome,
  activityToChainItemView,
  formatActivityKindLabel,
  groupActivitiesForChain,
  formatActivityChainDateLabel,
  parseActivityChainDateBadgeParts,
} from "@/features/activity/model/activity-display";
import type { Activity } from "@/features/activity/model/activity.types";

const sample = (overrides: Partial<Activity>): Activity => ({
  id: "11111111-1111-4111-8111-111111111111",
  via: "Call",
  date: "2026-12-15",
  time: "10:40:00",
  remarks: "Didn't respond",
  type: "follow_up",
  status: "scheduled",
  documentNumber: "QTN-001",
  referenceId: "22222222-2222-4222-8222-222222222222",
  reason: "Quotation",
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

describe("groupActivitiesForChain", () => {
  it("groups by activity date descending", () => {
    const groups = groupActivitiesForChain([
      sample({ id: "1", date: "2026-12-10", time: "09:00:00" }),
      sample({
        id: "2",
        date: "2026-12-15",
        time: "11:00:00",
        type: "follow_up",
        status: "failure",
      }),
    ]);
    expect(groups.map((group) => group.dateKey)).toEqual([
      "2026-12-15",
      "2026-12-10",
    ]);
    expect(groups[0]?.items).toHaveLength(1);
    expect(groups[0]?.items[0]?.statusLabel).toBe("Failure");
  });
});

describe("formatActivityChainDateLabel", () => {
  it("formats ISO dates for timeline bubbles", () => {
    expect(formatActivityChainDateLabel("2026-10-26")).toBe("26 Oct 2026");
  });
});

describe("activityFollowUpAwaitingOutcome", () => {
  it("is true only for scheduled follow-ups", () => {
    expect(
      activityFollowUpAwaitingOutcome({
        type: "follow_up",
        status: "scheduled",
      })
    ).toBe(true);
    expect(
      activityFollowUpAwaitingOutcome({
        type: "follow_up",
        status: "success",
      })
    ).toBe(false);
    expect(
      activityFollowUpAwaitingOutcome({
        type: "interaction",
        status: "scheduled",
      })
    ).toBe(false);
  });
});

describe("formatActivityKindLabel", () => {
  it("labels follow-ups and interactions for the timeline header", () => {
    expect(
      formatActivityKindLabel({ type: "follow_up", via: "Call" })
    ).toBe("Follow-up via Call");
    expect(
      formatActivityKindLabel({ type: "interaction", via: "Chat" })
    ).toBe("Interaction via Chat");
  });
});

describe("activityToChainItemView", () => {
  it("shows time only in meta (dates are on group headers)", () => {
    const scheduled = activityToChainItemView(
      sample({ type: "follow_up", status: "scheduled" })
    );
    expect(scheduled.metaRight).toBe("Due 10:40");

    const logged = activityToChainItemView(
      sample({ type: "follow_up", status: "success" })
    );
    expect(logged.metaRight).toBe("10:40");

    const interaction = activityToChainItemView(
      sample({ type: "interaction", status: "success" })
    );
    expect(interaction.metaRight).toBe("10:40");
  });

  it("uses compose action icons on the timeline header", () => {
    const interaction = activityToChainItemView(
      sample({ type: "interaction", via: "Call" })
    );
    expect(interaction.kindLabel).toBe("Interaction via Call");
    expect(interaction.stageLabel).toBe("Quotation");
    expect(interaction.icon).toBe(ACTIVITY_CHAIN_KIND_ICON.interaction);
    expect(interaction.showBody).toBe(false);

    const followUp = activityToChainItemView(
      sample({ type: "follow_up", via: "Call", reason: "Enquiry" })
    );
    expect(followUp.kindLabel).toBe("Follow-up via Call");
    expect(followUp.stageLabel).toBe("Enquiry");
    expect(followUp.icon).toBe(ACTIVITY_CHAIN_KIND_ICON.followUp);
  });
  it("shows modal outcome on its own row when follow-up is marked success", () => {
    const view = activityToChainItemView(
      sample({
        type: "follow_up",
        status: "success",
        reason: "Customer confirmed pricing",
        documentNumber: "QTN-001",
      })
    );
    expect(view.showBody).toBe(false);
    expect(view.outcome).toBe("Customer confirmed pricing");
    expect(view.showStatus).toBe(true);
    expect(view.statusLabel).toBe("Success");
    expect(view.canLogOutcome).toBe(false);
  });

  it("hides success status on logged interactions", () => {
    const view = activityToChainItemView(
      sample({
        type: "interaction",
        status: "success",
        reason: "Enquiry",
      })
    );
    expect(view.showStatus).toBe(false);
    expect(view.statusLabel).toBe("");
  });

  it("shows failure modal text under Outcome, not in the body", () => {
    const view = activityToChainItemView(
      sample({
        type: "follow_up",
        status: "failure",
        reason: "No response",
        documentNumber: "QTN-001",
      })
    );
    expect(view.showBody).toBe(false);
    expect(view.outcome).toBe("No response");
    expect(view.statusLabel).toBe("Failure");
  });
});

describe("parseActivityChainDateBadgeParts", () => {
  it("puts the rail on the units digit for two-digit days", () => {
    expect(parseActivityChainDateBadgeParts("2026-12-15")).toEqual({
      tensDigit: "1",
      unitsDigit: "5",
      monthYearLabel: "Dec 2026",
    });
  });

  it("uses a single units digit for single-digit days", () => {
    expect(parseActivityChainDateBadgeParts("2026-12-05")).toEqual({
      tensDigit: "",
      unitsDigit: "5",
      monthYearLabel: "Dec 2026",
    });
  });
});