import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

import { invalidateEnquiryListAndDetail } from "@/features/enquiry/lib/enquiry-query-cache";
import { createQueryKey } from "@/lib/query/query-keys";

describe("invalidateEnquiryListAndDetail", () => {
  it("invalidates the workflow kanban after an enquiry write", async () => {
    const queryClient = new QueryClient();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");

    await invalidateEnquiryListAndDetail(queryClient, "enq-1");

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: createQueryKey("kanban"),
    });
  });
});
