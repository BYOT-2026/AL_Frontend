import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApprovalsScreen } from "@/features/approval/components/approvals-screen";
import type { Approval } from "@/features/approval/model/approval.types";

afterEach(() => {
  cleanup();
});

const pendingOwnRequest: Approval = {
  id: "appr-1",
  salesOrderId: "so-1",
  salesOrderNumber: "so-26-27-001",
  kind: "edit_access",
  status: "pending",
  editPolicy: null,
  reason: "Need to correct quantity",
  requestedAt: "2026-12-21T10:00:00Z",
  requestedBy: "user-1",
  requestedByName: "Priya Shah",
  decidedAt: null,
  decidedBy: null,
};

describe("ApprovalsScreen", () => {
  it("hides Approve and Reject for the user who requested the change", () => {
    render(
      <ApprovalsScreen
        items={[pendingOwnRequest]}
        currentUserId="user-1"
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
    expect(screen.getByText("Waiting for a superior")).toBeInTheDocument();
  });

  it("shows Approve and Reject for an eligible approver", () => {
    render(
      <ApprovalsScreen
        items={[pendingOwnRequest]}
        currentUserId="manager-1"
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
  });
});
