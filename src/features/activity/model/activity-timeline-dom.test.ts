import { describe, expect, it } from "vitest";

import {
  activityTimelineBubbleElementId,
  activityTimelineItemElementId,
} from "@/features/activity/model/activity-timeline-dom";

describe("activityTimelineBubbleElementId", () => {
  it("suffixes the list item id so the bubble can be scrolled independently", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    expect(activityTimelineItemElementId(id)).toBe(
      `activity-timeline-item-${id}`
    );
    expect(activityTimelineBubbleElementId(id)).toBe(
      `activity-timeline-item-${id}-bubble`
    );
  });
});