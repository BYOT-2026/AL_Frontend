import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ItemsScreen } from "@/features/item/components/items-screen";
import type { Item } from "@/features/item/model/item.types";

afterEach(() => {
  cleanup();
});

const sampleItem: Item = {
  id: "item-1",
  companyId: "co-1",
  tempItemId: null,
  skuCode: "PN-001",
  skuName: "LED Panel 18W",
  description: null,
  imageUrl: null,
  category: null,
  brand: "phillips",
  uom: "PCS",
  hsn: null,
  gstRate: null,
  itemType: "product",
  dlp: "1250",
  status: "active",
  gstApplicability: null,
  taxabilityType: null,
  typeOfSupply: "goods",
  isStockItem: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

describe("ItemsScreen", () => {
  it("shows maintain stock and goods type from the API", () => {
    render(<ItemsScreen items={[sampleItem]} total={1} />);

    expect(
      screen.getByRole("columnheader", { name: "Maintain stock" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Goods Type" })
    ).toBeInTheDocument();

    expect(screen.getByText("Yes")).toBeInTheDocument();
    expect(screen.getByText("Product")).toBeInTheDocument();
  });
});