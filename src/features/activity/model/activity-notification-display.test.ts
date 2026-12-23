import { describe, expect, it } from "vitest";

import {
  formatActivityNotificationTitle,
  groupActivitiesForNotifications,
} from "@/features/activity/model/activity-notification-display";
import type { Activity } from "@/features/activity/model/activity.types";

const activity = (overrides: Partial<Activity>): Activity => ({
  id: "11111111-1111-4111-8111-111111111111",
  via: "Call",
  date: "2026-12-16",
  time: "10:40:00",
  remarks: "yfjgfjh",
  type: "follow_up",
  status: "scheduled",
  documentNumber: "QTN-001",
  referenceId: "22222222-2222-4222-8222-222222222222",
  reason: "Quotation",
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

describe("formatActivityNotificationTitle", () => {
  it("matches reference follow-up phrasing", () => {
    expect(formatActivityNotificationTitle(activity({}))).toBe(
      "Follow-up via Call"
    );
  });
});

describe("groupActivitiesForNotifications", () => {
  it("groups by reference and counts pending follow-ups", () => {
    const groups = groupActivitiesForNotifications([
      activity({}),
      activity({
        id: "33333333-3333-4333-8333-333333333333",
        type: "follow_up",
        status: "success",
      }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.documentNumber).toBe("QTN-001");
    expect(groups[0]?.stageLabel).toBe("Sales Quotation");
  });

  it("shows the sales order number for a sample return follow-up", () => {
    const groups = groupActivitiesForNotifications([
      activity({
        via: "system",
        status: "open",
        documentNumber: "so-26-27-001",
        reason: "Sales Order",
        remarks: "Sample Return Follow-up (smp-1)",
      }),
    ]);
    expect(groups[0]?.documentNumber).toBe("so-26-27-001");
    expect(groups[0]?.stageLabel).toBe("Sales Order");
    expect(groups[0]?.followUpCount).toBe(1);
  });
});
