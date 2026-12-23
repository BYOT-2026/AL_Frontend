import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QuotationSplitPreviewStack } from "@/features/quotation/components/quotation-split-preview-stack";
import type { QuotationSplitPreviewTableLine } from "@/features/quotation/model/quotation-split-preview";

function previewLine(
  rowId: string,
  itemLabel: string
): QuotationSplitPreviewTableLine {
  return {
    rowId,
    itemLabel,
    descriptionDisplay: "",
    imageUrl: null,
    qtyDisplay: "5",
    uomDisplay: "Nos",
    priceDisplay: "1000",
    amountDisplay: "5000",
    remarksDisplay: "—",
  };
}

describe("QuotationSplitPreviewStack", () => {
  it("keeps stacked split cards the same height as the front card", () => {
    render(
      <QuotationSplitPreviewStack
        combined={[previewLine("combined-1", "COB Light")]}
        bySplit={[
          {
            splitKey: "Dining",
            lines: [previewLine("dining-1", "COB Light")],
          },
          {
            splitKey: "Kitchen",
            lines: [
              previewLine("kitchen-1", "COB Light"),
              previewLine("kitchen-2", "Panel Light"),
              previewLine("kitchen-3", "Nut"),
            ],
          },
        ]}
      />
    );

    expect(screen.getByText("Dining")).toBeInTheDocument();
    const stackedCard = screen.getByRole("button", { name: /Kitchen/i });
    expect(stackedCard.className).toContain("absolute");
    expect(stackedCard.className).toContain("inset-0");
    expect(stackedCard.className).not.toContain("inset-x-0");
  });
});
