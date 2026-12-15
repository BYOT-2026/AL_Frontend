import { describe, expect, it } from "vitest";

import { parseActivityComposeForm } from "@/features/activity/model/activity-compose.schema";

describe("parseActivityComposeForm", () => {
  it("requires date, time, and remarks", () => {
    const result = parseActivityComposeForm({
      via: "Call",
      date: "",
      time: "",
      remarks: "",
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors.date).toBeDefined();
    expect(result.fieldErrors.time).toBeDefined();
    expect(result.fieldErrors.remarks).toBeDefined();
  });

  it("accepts a complete form", () => {
    const result = parseActivityComposeForm({
      via: "Call",
      date: "2026-12-15",
      time: "14:30:00",
      remarks: "Follow up on quote",
    });
    expect(result.success).toBe(true);
  });
});