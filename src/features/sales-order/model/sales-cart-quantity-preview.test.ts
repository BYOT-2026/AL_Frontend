import { describe, expect, it } from "vitest";
import {
  draftCartStockPreview,
  salesCartQuantityPreview,
} from "./sales-cart-quantity-preview";

const cart = {
  ordered_qty: "300.000",
  issued_qty: "0.000",
  available_stock: "200.000",
  pending_qty: "300.000",
  shortage_qty: "100.000",
};

describe("draft quantity preview", () => {
  it("uses server quantities when the order is saved", () => {
    expect(salesCartQuantityPreview(cart, "300")).toEqual({
      estimated: false,
      pending: "300.000",
      shortage: "100.000",
    });
  });
  it("updates shortage immediately for a changed quantity using the server stock", () => {
    expect(salesCartQuantityPreview(cart, "450")).toEqual({
      estimated: true,
      pending: "450",
      shortage: "250",
    });
    expect(salesCartQuantityPreview(cart, "150")).toEqual({
      estimated: true,
      pending: "150",
      shortage: "0",
    });
  });
  it("accounts for previously issued quantities using exact decimal arithmetic", () => {
    expect(
      salesCartQuantityPreview(
        { ...cart, issued_qty: "20.250", available_stock: "200.125" },
        "220.500"
      )
    ).toEqual({ estimated: true, pending: "200.25", shortage: "0.125" });
  });
  it("does not display an estimate for invalid input", () => {
    expect(salesCartQuantityPreview(cart, "")).toEqual({
      estimated: true,
      pending: null,
      shortage: null,
    });
  });
  it("computes pending and shortage for an unsaved draft row", () => {
    expect(draftCartStockPreview("4", "1.5")).toEqual({
      pending: "4",
      shortage: "2.5",
    });
    expect(draftCartStockPreview("1", "4")).toEqual({
      pending: "1",
      shortage: "0",
    });
  });
});
