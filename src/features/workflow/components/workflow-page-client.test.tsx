import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DashboardChromeProvider } from "@/features/dashboard/providers/dashboard-chrome-provider";

const { listKanbanCards } = vi.hoisted(() => ({
  listKanbanCards: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/crm-workflow",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/features/auth/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { id: "user-1" },
    isBootstrapping: false,
    hasPermission: () => true,
    reloadUser: vi.fn(),
  }),
}));

vi.mock("@/features/workflow/api/list-kanban", () => ({
  listKanbanCards,
}));

vi.mock("@/features/workflow/components/workflow-kanban", () => ({
  WorkflowKanban: () => <div>Kanban board</div>,
}));

import { WorkflowPageClient } from "@/features/workflow/components/workflow-page-client";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("WorkflowPageClient", () => {
  it("keeps the page fixed so each bucket can scroll", async () => {
    listKanbanCards.mockResolvedValue({
      items: [],
      counts: {
        enquiry: 0,
        salesQuotation: 0,
        salesOrder: 0,
        finalOrder: 0,
        lost: 0,
      },
      total: 0,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <DashboardChromeProvider>
          <WorkflowPageClient />
        </DashboardChromeProvider>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Kanban board")).toBeVisible();
    });

    expect(listKanbanCards).toHaveBeenCalledTimes(1);

    cleanup();
    listKanbanCards.mockResolvedValue({
      items: [],
      counts: {
        enquiry: 0,
        salesQuotation: 1,
        salesOrder: 0,
        finalOrder: 0,
        lost: 0,
      },
      total: 1,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <DashboardChromeProvider>
          <WorkflowPageClient />
        </DashboardChromeProvider>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(listKanbanCards).toHaveBeenCalledTimes(2);
    });

    const pageScroll = document.querySelector("[data-page-scroll]");
    expect(pageScroll).not.toBeNull();
    expect(pageScroll).toHaveClass("overflow-hidden", "min-h-0", "flex-1");
    expect(pageScroll).toContainElement(screen.getByText("Kanban board"));
  });
});
