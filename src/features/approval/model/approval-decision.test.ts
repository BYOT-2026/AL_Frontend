import { describe, expect, it } from "vitest";

import { canDecideApprovalRequest } from "@/features/approval/model/approval-decision";

describe("canDecideApprovalRequest", () => {
  it("blocks the requester from deciding their own pending request", () => {
    expect(
      canDecideApprovalRequest(
        { status: "pending", requestedBy: "user-1" },
        "user-1"
      )
    ).toBe(false);
  });

  it("lets another user decide a pending request they can see", () => {
    expect(
      canDecideApprovalRequest(
        { status: "pending", requestedBy: "user-1" },
        "manager-1"
      )
    ).toBe(true);
  });
});
