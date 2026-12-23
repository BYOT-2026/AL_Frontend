import { beforeEach, describe, expect, it, vi } from "vitest";

import { listActivitiesForNotifications } from "@/features/activity/api/list-activities-for-notifications";
import { ACTIVITY_WIRE_TYPE } from "@/features/activity/model/activity.constants";

const listActivities = vi.fn();

vi.mock("@/features/activity/api/list-activities", () => ({
  listActivities: (...args: unknown[]) => listActivities(...args),
}));

describe("listActivitiesForNotifications", () => {
  beforeEach(() => {
    listActivities.mockReset();
  });

  it("loads follow_up only and keeps pending scheduled rows", async () => {
    listActivities.mockResolvedValueOnce({
      items: [
        {
          id: "1",
          via: "Call",
          date: "2026-12-16",
          time: "09:00:00",
          remarks: null,
          type: "follow_up",
          status: "scheduled",
          documentNumber: "ENQ-1",
          referenceId: "22222222-2222-4222-8222-222222222222",
          reason: null,
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "2",
          via: "Call",
          date: "2026-12-15",
          time: "11:00:00",
          remarks: null,
          type: "follow_up",
          status: "success",
          documentNumber: "ENQ-1",
          referenceId: "22222222-2222-4222-8222-222222222222",
          reason: null,
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "3",
          via: "Chat",
          date: "2026-12-14",
          time: "08:00:00",
          remarks: null,
          type: "interaction",
          status: "success",
          documentNumber: "ENQ-1",
          referenceId: "22222222-2222-4222-8222-222222222222",
          reason: null,
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "4",
          via: "system",
          date: "2026-12-26",
          time: "05:27:00",
          remarks: "Sample Return Follow-up (smp-2)",
          type: "follow_up",
          status: "open",
          documentNumber: "smp-2",
          referenceId: "22222222-2222-4222-8222-222222222222",
          reason: null,
          createdAt: "",
          updatedAt: "",
        },
      ],
      limit: 100,
      offset: 0,
      total: 4,
    });

    const result = await listActivitiesForNotifications();

    expect(listActivities).toHaveBeenCalledTimes(1);
    expect(listActivities).toHaveBeenCalledWith({
      type: ACTIVITY_WIRE_TYPE.followUp,
      limit: 100,
      offset: 0,
    });
    expect(result.items.map((row) => row.id)).toEqual(["4", "1"]);
  });
});
