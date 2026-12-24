import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WorkflowKanban } from "@/features/workflow/components/workflow-kanban";
import type {
  KanbanCard,
  KanbanCounts,
} from "@/features/workflow/model/kanban.types";

const push = vi.fn();
const { getKanbanLostCancelReason } = vi.hoisted(() => ({
  getKanbanLostCancelReason: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
}));

vi.mock("@/components/ui/avatar", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/components/ui/avatar")>();
  return {
    ...actual,
    AvatarImage: ({ src, alt }: { src?: string; alt?: string }) => (
      <span data-avatar-src={src} aria-label={alt} />
    ),
  };
});

vi.mock("@/features/workflow/api/get-kanban-lost-cancel-reason", () => ({
  getKanbanLostCancelReason,
}));

vi.mock("@/components/react-bits/ReflectiveCard", () => ({
  default: ({
    name,
    badge,
    statusBadges,
  }: {
    name?: string;
    badge?: string;
    statusBadges?: ReactNode[];
  }) => (
    <div>
      <span>{badge}</span>
      <span>{name}</span>
      {statusBadges}
    </div>
  ),
}));

const counts: KanbanCounts = {
  enquiry: 1,
  salesQuotation: 0,
  salesOrder: 0,
  finalOrder: 0,
  lost: 0,
};

const card: KanbanCard = {
  referenceId: "ref-1",
  documentId: "enq-1",
  documentNumber: "enq-1",
  documentStatus: "open",
  refName: "Site A",
  partyName: "Acme Lights",
  salesExecutiveName: "Priya Shah",
  salesExecutiveProfileUrl: null,
  backupExecutiveNames: ["Rahul Mehta"],
  date: "2026-12-23",
  stage: "enquiry",
  paymentStatus: null,
  tallyStatus: null,
  isCredited: false,
};

function renderKanban(cards: KanbanCard[], nextCounts: KanbanCounts = counts) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <WorkflowKanban cards={cards} counts={nextCounts} />
    </QueryClientProvider>
  );
}

describe("WorkflowKanban", () => {
  afterEach(() => {
    cleanup();
    push.mockReset();
    getKanbanLostCancelReason.mockReset();
  });

  it("does not nest a button inside the card button", () => {
    renderKanban([card]);

    for (const button of screen.getAllByRole("button")) {
      expect(button.querySelector("button")).toBeNull();
    }
  });

  it("keeps the board horizontally scrollable", () => {
    const { container } = renderKanban([card]);

    const board = container.firstElementChild;
    expect(board).toHaveClass(
      "overflow-x-auto",
      "w-full",
      "min-w-0",
      "min-h-0",
      "flex-1"
    );
  });

  it("lets each bucket grow to fill the board width", () => {
    renderKanban([card]);

    expect(screen.getByRole("region", { name: "Enquiry" })).toHaveClass(
      "min-w-72",
      "flex-1",
      "basis-0"
    );
    expect(screen.getByRole("region", { name: "Lost" })).toHaveClass(
      "min-w-72",
      "flex-1"
    );
  });

  it("scrolls cards inside each bucket", () => {
    renderKanban([card]);

    const enquiry = screen.getByRole("region", { name: "Enquiry" });
    const list = enquiry.querySelector("[data-kanban-bucket-scroll]");
    expect(list).not.toBeNull();
    expect(list).toHaveClass("overflow-y-auto", "min-h-0", "flex-1");
    expect(list).toContainElement(
      screen.getByRole("button", { name: /Acme Lights/ })
    );
  });

  it("shows the sales executive photo", () => {
    renderKanban([
      {
        ...card,
        salesExecutiveProfileUrl: "/media/avatars/priya.png",
      },
    ]);

    expect(screen.getByLabelText("Priya Shah")).toHaveAttribute(
      "data-avatar-src",
      "/media/avatars/priya.png"
    );
  });

  it("hides Credit and Advance before the sales order stage", () => {
    renderKanban([{ ...card, isCredited: true, paymentStatus: "unpaid" }]);

    expect(screen.queryByText("Credit")).toBeNull();
    expect(screen.queryByText("Advance")).toBeNull();
    expect(screen.queryByText("Unpaid")).toBeNull();

    cleanup();
    renderKanban(
      [
        {
          ...card,
          documentNumber: "qtn-1",
          stage: "sales-quotation",
          isCredited: false,
          paymentStatus: "unpaid",
        },
      ],
      { ...counts, enquiry: 0, salesQuotation: 1 }
    );

    expect(screen.queryByText("Credit")).toBeNull();
    expect(screen.queryByText("Advance")).toBeNull();
    expect(screen.queryByText("Unpaid")).toBeNull();
  });

  it("shows Credit or Advance from the sales order stage", () => {
    renderKanban(
      [
        {
          ...card,
          documentNumber: "so-1",
          stage: "sales-order",
          isCredited: true,
          paymentStatus: "unpaid",
        },
      ],
      { ...counts, enquiry: 0, salesOrder: 1 }
    );

    expect(screen.getByText("Credit")).toBeVisible();
    expect(screen.getByText("Credit").className).toContain(
      "--status-danger-bg"
    );
    expect(screen.getByText("Unpaid").className).toContain(
      "--status-danger-bg"
    );

    cleanup();
    renderKanban(
      [
        {
          ...card,
          documentNumber: "so-2",
          stage: "sales-order",
          isCredited: false,
          paymentStatus: "unpaid",
        },
      ],
      { ...counts, enquiry: 0, salesOrder: 1 }
    );

    expect(screen.getByText("Advance")).toBeVisible();
    expect(screen.getByText("Advance").className).toContain("--status-info-bg");
    expect(screen.getByText("Unpaid").className).toContain(
      "--status-danger-bg"
    );

    cleanup();
    renderKanban(
      [
        {
          ...card,
          documentNumber: "so-3",
          stage: "sales-order",
          isCredited: false,
          paymentStatus: "partial",
        },
      ],
      { ...counts, enquiry: 0, salesOrder: 1 }
    );

    expect(screen.getByText("Partial").className).toContain(
      "--status-partial-bg"
    );
  });

  it("shows Billed or Invoiced on a final order card", () => {
    renderKanban(
      [
        {
          ...card,
          referenceId: "ref-fo",
          documentId: "fo-1",
          documentNumber: "fo-1",
          documentStatus: "draft",
          stage: "final-order",
          paymentStatus: "unpaid",
          tallyStatus: "pending",
        },
      ],
      { ...counts, enquiry: 0, finalOrder: 1 }
    );

    expect(screen.getByText("Billed")).toBeVisible();
    expect(screen.queryByText(/Tally/)).toBeNull();

    cleanup();
    renderKanban(
      [
        {
          ...card,
          referenceId: "ref-fo-2",
          documentId: "fo-2",
          documentNumber: "fo-2",
          documentStatus: "submitted",
          stage: "final-order",
          paymentStatus: "paid",
          tallyStatus: "tagged",
        },
      ],
      { ...counts, enquiry: 0, finalOrder: 1 }
    );

    expect(screen.getByText("Invoiced")).toBeVisible();
    expect(screen.queryByText(/Tally/)).toBeNull();
  });

  it("opens the current-stage document when the card is activated", async () => {
    const user = userEvent.setup();
    renderKanban([card]);

    await user.click(screen.getByRole("button", { name: /Acme Lights/ }));

    expect(push).toHaveBeenCalledWith("/crm-enquiries/enq-1");
  });

  it("opens a cancelled sales order from the Lost bucket", async () => {
    const user = userEvent.setup();
    renderKanban(
      [
        {
          ...card,
          documentId: "so-lost-1",
          documentNumber: "so-26-27-902",
          documentStatus: "canceled",
          stage: "lost",
        },
      ],
      { ...counts, enquiry: 0, lost: 1 }
    );

    await user.click(screen.getByRole("button", { name: /Acme Lights/ }));

    expect(push).toHaveBeenCalledWith("/selling-sales-orders/so-lost-1");
  });

  it("shows the cancel reason when hovering a Lost card", async () => {
    const user = userEvent.setup();
    getKanbanLostCancelReason.mockResolvedValue("Price");
    renderKanban(
      [
        {
          ...card,
          documentId: "enq-lost-1",
          documentNumber: "enq-26-27-001",
          documentStatus: "cancelled",
          stage: "lost",
        },
      ],
      { ...counts, enquiry: 0, lost: 1 }
    );

    await user.hover(screen.getByRole("button", { name: /Acme Lights/ }));

    expect(await screen.findByText("Price")).toBeVisible();
    expect(getKanbanLostCancelReason).toHaveBeenCalledWith({
      kind: "enquiry",
      documentId: "enq-lost-1",
    });
  });

  it("does not load a cancel reason for an open enquiry card", async () => {
    const user = userEvent.setup();
    renderKanban([card]);

    await user.hover(screen.getByRole("button", { name: /Acme Lights/ }));

    await waitFor(() => {
      expect(getKanbanLostCancelReason).not.toHaveBeenCalled();
    });
    expect(screen.queryByText("Price")).toBeNull();
  });
});
