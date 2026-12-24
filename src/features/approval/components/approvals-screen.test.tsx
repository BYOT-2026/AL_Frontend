import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApprovalsScreen } from "@/features/approval/components/approvals-screen";
import type { Approval } from "@/features/approval/model/approval.types";

const { useSalesOrderReturns } = vi.hoisted(() => ({
  useSalesOrderReturns: vi.fn(),
}));
vi.mock("@/features/sales-order", () => ({
  useSalesOrderReturns,
  useSalesOrder: (id: string | undefined) => ({
    data: id ? { customerName: "Rahul Varma" } : undefined,
    isPending: false,
  }),
}));

afterEach(() => {
  useSalesOrderReturns.mockReset();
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
  it("summarizes only the requests shown on the dashboard", () => {
    render(
      <ApprovalsScreen
        embedded
        items={[
          pendingOwnRequest,
          { ...pendingOwnRequest, id: "2", kind: "refund" },
        ]}
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />
    );
    const chart = within(
      screen.getByRole("figure", { name: "Requests shown by type" })
    );
    expect(chart.getByText("Refund")).toBeInTheDocument();
    expect(chart.getAllByText("1")).toHaveLength(2);
  });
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

    expect(
      screen.getByRole("button", { name: "Edit Access request details" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
  });
});

it.each([
  ["sales_return", "Sales Return", "sr-1"],
  ["material_return", "Material Return", "mr-1"],
])(
  "shows the linked %s request when its approval row is clicked",
  async (kind, title, number) => {
    const user = userEvent.setup();
    const request = {
      id: "return-1",
      approval_id: null,
      return_number: number,
      kind,
      return_date: "2026-12-24",
      remarks: null,
      lines: [
        {
          id: "line-1",
          item_name: "COB Light",
          facility_name: "Warehouse 2",
          qty: "10.000",
          uom: "pcs",
          source_document_number: "so-source-1",
        },
      ],
    };
    useSalesOrderReturns.mockReturnValue({
      data: [{ ...request, id: "unrelated", lines: [] }, request],
      isPending: false,
      isError: false,
    });
    render(
      <ApprovalsScreen
        items={[
          {
            ...pendingOwnRequest,
            kind,
            stockReturnId: "return-1",
            reason: "Return requested",
          },
        ]}
        currentUserId="user-1"
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />
    );
    expect(useSalesOrderReturns).not.toHaveBeenCalled();
    await user.click(screen.getByText("Return requested"));
    const dialog = screen.getByRole("dialog", {
      name: `${title} request · ${number.toUpperCase()}`,
    });
    expect(within(dialog).getByText("Rahul Varma")).toBeInTheDocument();
    expect(within(dialog).getByText("COB Light")).toBeInTheDocument();
    expect(within(dialog).getByText("Warehouse 2")).toBeInTheDocument();
    expect(within(dialog).getByText("10 pcs")).toBeInTheDocument();
    expect(within(dialog).getByText("SO-SOURCE-1")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(
      screen.getByRole("button", { name: /return request details/i })
    ).toHaveFocus();
  }
);

it.each(["sales_return", "refund"])(
  "offers one-time approval for %s",
  async (kind) => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const request = { ...pendingOwnRequest, kind };
    render(
      <ApprovalsScreen
        items={[request]}
        currentUserId="manager-1"
        onApprove={onApprove}
        onReject={vi.fn()}
      />
    );
    expect(
      screen.queryByRole("button", { name: "More approve options" })
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledWith(request);
  }
);

it("distinguishes request types and opens refund details without a linked sales order", async () => {
  const user = userEvent.setup();
  render(
    <ApprovalsScreen
      embedded
      items={[
        pendingOwnRequest,
        { ...pendingOwnRequest, id: "return", kind: "sales_return" },
        {
          ...pendingOwnRequest,
          id: "refund",
          kind: "refund",
          salesOrderId: null,
          salesOrderNumber: null,
          refundNumber: "rf-1",
          refundAmount: "1250.50",
          reason: "Refund overpayment",
        },
      ]}
      onApprove={vi.fn()}
      onReject={vi.fn()}
    />
  );
  expect(
    screen.getByRole("columnheader", { name: "Type" })
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole("table")).getByText("Edit Access")
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole("table")).getByText("Sales Return")
  ).toBeInTheDocument();
  await user.click(
    screen.getByRole("button", { name: "Refund request details" })
  );
  const dialog = screen.getByRole("dialog", { name: "Refund request · RF-1" });
  expect(within(dialog).getByText("Unavailable")).toBeInTheDocument();
  expect(within(dialog).getByText("₹1250.50")).toBeInTheDocument();
  expect(within(dialog).getByText("Refund overpayment")).toBeInTheDocument();
});

it("shows the Sales Order ID in the table and the edit access modal", async () => {
  const user = userEvent.setup();
  render(
    <ApprovalsScreen
      items={[pendingOwnRequest]}
      onApprove={vi.fn()}
      onReject={vi.fn()}
    />
  );
  expect(
    screen.getByRole("columnheader", { name: "Sales order" })
  ).toBeInTheDocument();
  await user.click(
    screen.getByRole("button", { name: "Edit Access request details" })
  );
  const dialog = screen.getByRole("dialog", { name: "Edit Access request" });
  expect(
    within(dialog).getByRole("link", { name: "SO-26-27-001" })
  ).toBeInTheDocument();
});
