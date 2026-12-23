import { describe, expect, it } from "vitest";

import { ACTIVITY_CHAIN_KIND_ICON } from "@/features/activity/model/activity.constants";
import {
  ACTIVITY_SYSTEM_CHAIN_ACTOR,
  activityFollowUpAwaitingOutcome,
  activityToChainItemView,
  formatActivityKindLabel,
  formatActivitySystemLogTitle,
  systemLogNarrative,
  groupActivitiesForChain,
  formatActivityChainDateLabel,
  isSystemLogActivity,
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
  it("is true for scheduled and open follow-ups", () => {
    expect(
      activityFollowUpAwaitingOutcome({
        type: "follow_up",
        status: "scheduled",
      })
    ).toBe(true);
    expect(
      activityFollowUpAwaitingOutcome({
        type: "follow_up",
        status: "pending",
      })
    ).toBe(true);
    expect(
      activityFollowUpAwaitingOutcome({
        type: "follow_up",
        status: "open",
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

describe("system log activities", () => {
  it("detects server-authored enquiry rows", () => {
    expect(isSystemLogActivity({ type: "system_log", via: "System" })).toBe(
      true
    );
    expect(isSystemLogActivity({ type: "interaction", via: "system" })).toBe(
      true
    );
    expect(isSystemLogActivity({ type: "follow_up", via: "Call" })).toBe(false);
    expect(isSystemLogActivity({ type: "onboarded", via: "Call" })).toBe(true);
  });

  it("prefers full onboarded remarks from the API", () => {
    expect(
      systemLogNarrative({
        remarks: "Customer onboarded by Sales Executive",
        reason: "Enquiry",
      })
    ).toBe("Customer was onboarded by Sales Executive.");

    const onboarded = activityToChainItemView(
      sample({
        type: "system_log",
        via: "System",
        status: "success",
        remarks: "Customer onboarded by Sales Executive",
        reason: "Enquiry",
      }),
      { imageUrl: null, initials: "AB", displayName: "User", username: "user" }
    );
    expect(onboarded.kindLabel).toBe(
      "Customer was onboarded by Sales Executive."
    );
    expect(onboarded.remarks).toBeNull();
    expect(onboarded.actor?.initials).toBe("SY");
  });

  it("falls back from legacy short remarks to reason narrative", () => {
    expect(
      systemLogNarrative({
        remarks: "onboarded",
        reason: "Customer onboarded by Sales Executive",
        type: "interaction",
        status: "success",
      })
    ).toBe("Customer was onboarded by Sales Executive.");
  });

  it("maps legacy onboarded remarks token when reason is only the stage", () => {
    expect(
      systemLogNarrative({
        remarks: "onboarded",
        reason: "Enquiry",
        type: "interaction",
        status: "success",
      })
    ).toBe("Customer was onboarded by Sales Executive.");

    const view = activityToChainItemView(
      sample({
        type: "interaction",
        via: "system",
        status: "success",
        remarks: "onboarded",
        reason: "Enquiry",
      }),
      { imageUrl: null, initials: "AB", displayName: "User", username: "user" }
    );
    expect(view.kindLabel).toBe("Customer was onboarded by Sales Executive.");
  });

  it("renders draft and submit titles for the timeline", () => {
    expect(
      formatActivitySystemLogTitle({
        remarks: "Enquiry ENQ-12 saved as draft",
        status: "success",
        reason: null,
      })
    ).toBe("Enquiry ENQ-12 was saved as a draft.");
    expect(
      formatActivitySystemLogTitle({
        remarks: null,
        status: "draft",
        reason: null,
      })
    ).toBe("Enquiry drafted");
    expect(
      formatActivitySystemLogTitle({
        remarks: null,
        status: "submitted",
        reason: null,
      })
    ).toBe("Enquiry submitted");

    const view = activityToChainItemView(
      sample({
        type: "system_log",
        via: "System",
        status: "draft",
        remarks: null,
        reason: "Enquiry",
      }),
      { imageUrl: null, initials: "AB", displayName: "User", username: "user" }
    );
    expect(view.kindLabel).toBe("Enquiry drafted");
    expect(view.icon).toBe(ACTIVITY_CHAIN_KIND_ICON.systemLog);
    expect(view.actor).toEqual(ACTIVITY_SYSTEM_CHAIN_ACTOR);
    expect(view.actor?.initials).toBe("SY");
    expect(view.showStatus).toBe(false);

    const viaSystem = activityToChainItemView(
      sample({
        type: "interaction",
        via: "system",
        status: "success",
        remarks: "onboarding",
        reason: "Enquiry",
      }),
      { imageUrl: null, initials: "AB", displayName: "User", username: "user" }
    );
    expect(viaSystem.kindLabel).toBe(
      "Customer was onboarded by Sales Executive."
    );
    expect(viaSystem.actor?.initials).toBe("SY");
    expect(viaSystem.icon).toBe(ACTIVITY_CHAIN_KIND_ICON.systemLog);
  });
});

describe("pretty sales-order system remarks", () => {
  it("shows plain English on the timeline title", () => {
    const view = activityToChainItemView(
      sample({
        type: "interaction",
        via: "system",
        status: "closed",
        remarks: "Payment pay-26-27-001 recorded (10000.00)",
        reason: null,
        documentNumber: "pay-26-27-001",
      })
    );
    expect(view.kindLabel).toBe(
      "A payment of ₹10,000.00 was received (PAY-26-27-001)."
    );
    expect(view.remarks).toBeNull();
  });
});

describe("formatActivityKindLabel", () => {
  it("labels follow-ups and interactions for the timeline header", () => {
    expect(formatActivityKindLabel({ type: "follow_up", via: "Call" })).toBe(
      "Follow-up via Call"
    );
    expect(formatActivityKindLabel({ type: "interaction", via: "Chat" })).toBe(
      "Interaction via Chat"
    );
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
    expect(interaction.stageLabel).toBe("Sales Quotation");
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

  it("lets a sample return follow-up be closed from the Scheduled menu", () => {
    const view = activityToChainItemView(
      sample({
        type: "follow_up",
        via: "system",
        status: "open",
        remarks: "Sample Return Follow-up (smp-2)",
        documentNumber: "smp-2",
        reason: null,
      })
    );
    expect(view.statusLabel).toBe("Scheduled");
    expect(view.canLogOutcome).toBe(true);
    expect(view.showBody).toBe(true);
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
