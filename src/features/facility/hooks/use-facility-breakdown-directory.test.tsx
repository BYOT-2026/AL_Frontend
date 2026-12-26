import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useFacilityBreakdownDirectory } from "./use-facility-breakdown-directory";

const { listAllFacilities } = vi.hoisted(() => ({
  listAllFacilities: vi.fn(),
}));
vi.mock("@/features/facility/api/list-all-facilities", () => ({
  listAllFacilities,
}));

it("loads the full facility directory when the authenticated workflow enables it", async () => {
  const locations = [
    { id: "store", name: "Store 1", kind: "store" },
    { id: "warehouse", name: "Warehouse 1", kind: "warehouse" },
  ];
  listAllFacilities.mockResolvedValueOnce(locations);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, rerender } = renderHook(
    ({ enabled }) => useFacilityBreakdownDirectory(enabled),
    { initialProps: { enabled: false }, wrapper }
  );
  expect(listAllFacilities).not.toHaveBeenCalled();
  rerender({ enabled: true });
  await waitFor(() =>
    expect(result.current).toEqual({ locations, status: "ready" })
  );
  rerender({ enabled: false });
  expect(result.current).toEqual({ locations: [], status: "unavailable" });
});
