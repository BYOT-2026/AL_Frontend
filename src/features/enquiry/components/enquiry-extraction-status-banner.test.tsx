import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EnquiryExtractionStatusBanner } from "@/features/enquiry/components/enquiry-extraction-status-banner";

afterEach(() => {
  cleanup();
});

describe("EnquiryExtractionStatusBanner", () => {
  it("renders nothing when all extractions are completed", () => {
    const { container } = render(
      <EnquiryExtractionStatusBanner
        extractions={[
          {
            id: "ext-1",
            status: "completed",
            failureReason: null,
            fileName: "boq.xlsx",
            createdAt: null,
            updatedAt: null,
          },
        ]}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders pending state while extraction is in progress", () => {
    render(
      <EnquiryExtractionStatusBanner
        extractions={[
          {
            id: "ext-1",
            status: "pending",
            failureReason: null,
            fileName: "boq.xlsx",
            createdAt: null,
            updatedAt: null,
          },
        ]}
      />
    );
    expect(screen.getByText("Extracting requirements…")).toBeVisible();
    expect(screen.getByText("boq.xlsx")).toBeVisible();
  });

  it("renders failure reason and triggers Retry for failed extractions", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <EnquiryExtractionStatusBanner
        extractions={[
          {
            id: "ext-2",
            status: "failed",
            failureReason: "Could not parse spreadsheet",
            fileName: "boq.xlsx",
            createdAt: null,
            updatedAt: null,
          },
        ]}
        onRetry={onRetry}
      />
    );

    expect(screen.getByText("Failed")).toBeVisible();
    expect(screen.getByText("Could not parse spreadsheet")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledWith("ext-2");
  });
});
