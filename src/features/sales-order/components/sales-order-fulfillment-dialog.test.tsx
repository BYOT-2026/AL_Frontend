import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { InventoryItem } from "@/features/inventory";
import { createApiError } from "@/lib/api/errors";
import { SalesOrderFulfillmentDialog } from "@/features/sales-order/components/sales-order-fulfillment-dialog";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ createAppApiClient: () => ({ post }) }));

const order: SalesOrderDetail = {
  id: "so-1",
  salesOrderNumber: "so-001",
  referenceId: "reference-1",
  quotationId: null,
  quotationNumber: null,
  orderDate: "2026-12-22",
  status: "confirmed",
  refName: "Customer",
  customerId: "customer-1",
  customerName: "Customer",
  leadId: null,
  leadName: null,
  salesExecutiveId: "user-1",
  salesExecutiveName: "Executive",
  backupExecutiveIds: [],
  backupExecutiveNames: [],
  confirmedAt: null,
  canceledAt: null,
  cancelReason: null,
  mobileNumber: null,
  referredBy: null,
  isPosSale: false,
  isApproveOnce: false,
  isAlwaysApprove: false,
  approvals: [],
  lines: [
    {
      id: "line-1",
      lineNo: 1,
      itemId: "item-1",
      itemName: "Pendant",
      skuCode: "P1",
      orderedQty: "4",
      issuedQty: "0",
      unitPrice: "500",
      lineTotal: "2000",
      supplyTypeSnapshot: "goods",
      taxRate: "18",
      uom: "PCS",
    },
  ],
};

const inventory: InventoryItem[] = [
  {
    itemId: "item-1",
    skuCode: "P1",
    itemName: "Pendant",
    brand: null,
    uom: "PCS",
    status: "active",
    category: null,
    total: "4",
    facilities: [
      {
        facilityId: "warehouse",
        facilityName: "Warehouse",
        facilityKind: "warehouse",
        onHand: "4.000",
      },
      {
        facilityId: "store",
        facilityName: "Store",
        facilityKind: "store",
        onHand: "2.000",
      },
    ],
  },
];

describe("Sales Order fulfillment dialog", () => {
  beforeEach(() => {
    post.mockReset();
  });
  afterEach(() => {
    cleanup();
  });

  it("opens the allocation form with the lines selected in the cart", () => {
    render(
      <SalesOrderFulfillmentDialog
        mode="dc"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        selectedLineIds={["line-1"]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    expect(screen.getByRole("heading", { name: "New DC" })).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" })
    ).toBeInTheDocument();
    expect(screen.getByText("Avail: 4")).toBeInTheDocument();
    expect(screen.queryByText("Avail: 4.000")).not.toBeInTheDocument();
    expect(screen.queryByText("4.000")).not.toBeInTheDocument();
  });

  it("keeps facility quantities and shows backend refusal", async () => {
    post.mockRejectedValue(
      createApiError({
        category: "conflict",
        code: "STOCK_WOULD_GO_NEGATIVE",
        message: "Insufficient stock.",
        retryable: false,
      })
    );
    const user = userEvent.setup();
    const close = vi.fn();
    render(
      <SalesOrderFulfillmentDialog
        mode="dc"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        onClose={close}
        onSaved={vi.fn()}
      />
    );
    await user.type(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" }),
      "2"
    );
    await user.click(
      screen.getByRole("button", { name: "Confirm & Issue DC" })
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Insufficient stock."
    );
    expect(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" })
    ).toHaveValue("2");
    expect(close).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalledWith(
      "/api/v1/sales-orders/so-1/slips",
      expect.objectContaining({
        kind: "dc",
        lines: [
          {
            sales_order_line_id: "line-1",
            qty: "2",
            allocations: [{ facility_id: "warehouse", qty: "2" }],
            no_accessories_used: false,
          },
        ],
      })
    );
  });

  it("requests a billing preview before creating any final order", async () => {
    post.mockResolvedValue({
      data: {
        total_amount: "1000.00",
        closes_order: false,
        lines: [
          {
            sales_order_line_id: "line-1",
            sales_slip_line_id: "slip-line-1",
            item_id: "item-1",
            item_name: "Pendant",
            uom: "PCS",
            source_kind: "dc",
            source_number: "DC-001",
            qty: "2.000",
            unit_price: "500.00",
            tax_rate: "18.00",
            line_total: "1000.00",
            remaining_service_amount: null,
            service_amount_locked: false,
          },
        ],
      },
    });
    render(
      <SalesOrderFulfillmentDialog
        mode="review"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={["slip-1"]}
        slipNumbers={["dc-001"]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Create Billed Final Order" })
      ).toBeEnabled()
    );
    expect(
      screen.queryByRole("button", { name: "Review Billing" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        "One Billed Final Order will be created for the lines below.",
        {
          exact: false,
        }
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText("Selected slips: DC-001.", { exact: false })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "To bill" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Unit rate" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Amount (incl. GST)" })
    ).toBeInTheDocument();
    expect(screen.getByText("2 PCS")).toBeInTheDocument();
    expect(screen.queryByText("2.000")).not.toBeInTheDocument();
    expect(screen.getByText("Total (incl. GST)")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith(
      "/api/v1/sales-orders/so-1/final-orders/preview",
      expect.objectContaining({
        billing_scope: "slip",
        slip_ids: ["slip-1"],
        direct_lines: [],
      })
    );
  });

  it("refreshes the billing preview after a service amount changes", async () => {
    const servicePreview = {
      total_amount: "5000.00",
      closes_order: false,
      lines: [
        {
          sales_order_line_id: "service-1",
          sales_slip_line_id: "slip-line-1",
          item_id: "svc-1",
          item_name: "ITC",
          uom: "NOS",
          source_kind: "service",
          source_number: "dc-1",
          qty: "1.000",
          unit_price: "5000.00",
          tax_rate: "18.00",
          line_total: "5000.00",
          remaining_service_amount: "5000.00",
          service_amount_locked: false,
        },
      ],
    };
    post.mockResolvedValueOnce({ data: servicePreview }).mockResolvedValueOnce({
      data: {
        ...servicePreview,
        total_amount: "2500.00",
        lines: [
          {
            ...servicePreview.lines[0],
            unit_price: "2500.00",
            line_total: "2500.00",
          },
        ],
      },
    });
    const user = userEvent.setup();
    render(
      <SalesOrderFulfillmentDialog
        mode="review"
        order={{
          ...order,
          lines: [
            {
              id: "service-1",
              lineNo: 1,
              itemId: "svc-1",
              itemName: "ITC",
              skuCode: "ITC",
              orderedQty: "1",
              issuedQty: "1",
              unitPrice: "5000",
              lineTotal: "5000",
              supplyTypeSnapshot: "services",
              taxRate: "18",
              uom: "NOS",
            },
          ],
        }}
        inventory={inventory}
        items={[]}
        slipIds={["slip-1"]}
        slipNumbers={["dc-1"]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Create Billed Final Order" })
      ).toBeEnabled()
    );
    const amount = screen.getByRole("textbox", {
      name: "Billing amount for ITC",
    });
    await user.clear(amount);
    await user.type(amount, "2500");
    expect(
      screen.queryByRole("button", { name: "Refresh Preview" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Create Billed Final Order" })
    ).toBeDisabled();
    await waitFor(() =>
      expect(post).toHaveBeenLastCalledWith(
        "/api/v1/sales-orders/so-1/final-orders/preview",
        expect.objectContaining({
          service_charges: [
            { sales_order_line_id: "service-1", amount: "2500" },
          ],
        })
      )
    );
    expect(await screen.findByText("₹2,500.00")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Create Billed Final Order" })
    ).toBeEnabled();
  });

  it("opens Express Bill as New REG and bills the remaining split", async () => {
    post.mockResolvedValue({
      data: {
        total_amount: "2000.00",
        closes_order: true,
        lines: [
          {
            sales_order_line_id: "line-1",
            sales_slip_line_id: null,
            item_id: "item-1",
            item_name: "Pendant",
            uom: "PCS",
            source_kind: "regular",
            source_number: null,
            qty: "4.000",
            unit_price: "500.00",
            tax_rate: "18.00",
            line_total: "2000.00",
            remaining_service_amount: null,
            service_amount_locked: false,
          },
        ],
      },
    });
    const user = userEvent.setup();
    render(
      <SalesOrderFulfillmentDialog
        mode="express"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        issuedSlips={[]}
        cartLines={[
          {
            id: "line-1",
            pending_qty: "4",
            remaining_service_amount: "0.00",
            available_facilities: [
              {
                facility_id: "warehouse",
                facility_name: "Warehouse",
                qty: "4",
              },
              { facility_id: "store", facility_name: "Store", qty: "2" },
            ],
            issued_facilities: [],
          } as never,
        ]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    expect(
      screen.getByRole("heading", { name: "New REG" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Enter a quantity for either facility. Express Bill fills the remaining quantity in the other facility.",
        { exact: false }
      )
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Remove Pendant from transaction" })
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeDisabled();
    await user.type(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" }),
      "2"
    );
    expect(
      screen.getByRole("textbox", { name: "Store quantity for Pendant" })
    ).toHaveValue("2");
    await user.click(screen.getByRole("button", { name: "Review Billing" }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        "/api/v1/sales-orders/so-1/final-orders/preview",
        expect.objectContaining({
          billing_scope: "sales_order",
          slip_ids: [],
          direct_lines: [
            {
              sales_order_line_id: "line-1",
              qty: "4",
              no_accessories_used: false,
              allocations: [
                { facility_id: "warehouse", qty: "2" },
                { facility_id: "store", qty: "2" },
              ],
            },
          ],
        })
      )
    );
  });

  it("asks Express Bill to tag extra accessories for an issued unbilled service", async () => {
    post.mockResolvedValue({
      data: {
        total_amount: "7000.00",
        closes_order: true,
        lines: [
          {
            sales_order_line_id: "line-1",
            sales_slip_line_id: null,
            item_id: "item-1",
            item_name: "Pendant",
            uom: "PCS",
            source_kind: "regular",
            source_number: null,
            qty: "4.000",
            unit_price: "500.00",
            tax_rate: "18.00",
            line_total: "2000.00",
            remaining_service_amount: null,
            service_amount_locked: false,
          },
          {
            sales_order_line_id: "service-1",
            sales_slip_line_id: "slip-line-1",
            item_id: "svc-1",
            item_name: "ITC",
            uom: "NOS",
            source_kind: "service",
            source_number: "dc-1",
            qty: "1.000",
            unit_price: "5000.00",
            tax_rate: "18.00",
            line_total: "5000.00",
            remaining_service_amount: "5000.00",
            service_amount_locked: false,
          },
        ],
      },
    });
    const user = userEvent.setup();
    render(
      <SalesOrderFulfillmentDialog
        mode="express"
        order={{
          ...order,
          lines: [
            ...order.lines,
            {
              id: "service-1",
              lineNo: 2,
              itemId: "svc-1",
              itemName: "ITC",
              skuCode: "ITC",
              orderedQty: "1",
              issuedQty: "1",
              unitPrice: "5000",
              lineTotal: "5000",
              supplyTypeSnapshot: "services",
              taxRate: "18",
              uom: "NOS",
            },
          ],
        }}
        inventory={[
          ...inventory,
          {
            itemId: "nut-1",
            skuCode: "NUT",
            itemName: "Nut",
            brand: null,
            uom: "NOS",
            status: "active",
            category: null,
            total: "10",
            facilities: [
              {
                facilityId: "warehouse",
                facilityName: "Warehouse",
                facilityKind: "warehouse",
                onHand: "10.000",
              },
              {
                facilityId: "store",
                facilityName: "Store",
                facilityKind: "store",
                onHand: "8.000",
              },
            ],
          },
        ]}
        items={[
          {
            id: "nut-1",
            skuCode: "NUT",
            skuName: "Nut",
            itemType: "accessory",
            isStockItem: true,
            status: "active",
            uom: "NOS",
          } as never,
        ]}
        slipIds={[]}
        issuedSlips={[
          {
            id: "slip-1",
            sales_order_id: "so-1",
            reference_id: "reference-1",
            slip_number: "dc-1",
            kind: "dc",
            status: "issued",
            issue_date: "2026-12-22",
            expected_return_date: null,
            services_billed: false,
            created_at: "2026-12-22T00:00:00Z",
            remarks: null,
            follow_up_activity_id: null,
            lines: [
              {
                id: "slip-line-1",
                sales_order_line_id: "service-1",
                item_id: "svc-1",
                item_name: "ITC",
                uom: "NOS",
                line_kind: "service",
                qty: "1.000",
                returned_qty: "0.000",
                billed_qty: "0.000",
                service_billed: false,
                no_accessories_used: false,
                allocations: [],
                accessories: [
                  {
                    facility_id: "store",
                    facility_name: "Store",
                    qty: "5.000",
                    item_id: "nut-1",
                    item_name: "Nut",
                    uom: "NOS",
                    returned_qty: "0.000",
                  },
                ],
              },
            ],
          },
        ]}
        cartLines={[
          {
            id: "line-1",
            pending_qty: "4",
            remaining_service_amount: "0.00",
            available_facilities: [
              {
                facility_id: "warehouse",
                facility_name: "Warehouse",
                qty: "4",
              },
              { facility_id: "store", facility_name: "Store", qty: "2" },
            ],
            issued_facilities: [],
          } as never,
          {
            id: "service-1",
            pending_qty: "0",
            remaining_service_amount: "5000.00",
            available_facilities: [],
            issued_facilities: [],
          } as never,
        ]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    expect(screen.getByText("ITC · Service")).toBeInTheDocument();
    expect(
      screen.getByText("Already tagged on dc-1: Nut 5")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tag accessories (optional)" })
    ).toBeInTheDocument();
    await user.type(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" }),
      "2"
    );
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeEnabled();
    await user.click(
      screen.getByRole("button", { name: "Tag accessories (optional)" })
    );
    await user.click(screen.getByRole("checkbox", { name: "Nut" }));
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeDisabled();
    await user.type(
      screen.getByRole("textbox", {
        name: "Warehouse quantity for Nut under ITC",
      }),
      "3"
    );
    await user.click(screen.getByRole("button", { name: "Review Billing" }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        "/api/v1/sales-orders/so-1/final-orders/preview",
        expect.objectContaining({
          billing_scope: "sales_order",
          slip_ids: [],
          direct_lines: [
            {
              sales_order_line_id: "line-1",
              qty: "4",
              no_accessories_used: false,
              allocations: [
                { facility_id: "warehouse", qty: "2" },
                { facility_id: "store", qty: "2" },
              ],
            },
          ],
          extra_slip_accessories: [
            {
              sales_slip_line_id: "slip-line-1",
              accessories: [
                { item_id: "nut-1", facility_id: "warehouse", qty: "3" },
              ],
            },
          ],
        })
      )
    );
  });

  it("bills an issued service from the selected slip in Combine Billing", async () => {
    post.mockResolvedValue({
      data: {
        total_amount: "5000.00",
        closes_order: false,
        lines: [
          {
            sales_order_line_id: "service-1",
            sales_slip_line_id: "slip-line-1",
            item_id: "svc-1",
            item_name: "ITC",
            uom: "NOS",
            source_kind: "service",
            source_number: "dc-1",
            qty: "1.000",
            unit_price: "5000.00",
            tax_rate: "18.00",
            line_total: "5000.00",
            remaining_service_amount: "5000.00",
            service_amount_locked: false,
          },
        ],
      },
    });
    const user = userEvent.setup();
    render(
      <SalesOrderFulfillmentDialog
        mode="combine"
        order={{
          ...order,
          lines: [
            {
              id: "service-1",
              lineNo: 1,
              itemId: "svc-1",
              itemName: "ITC",
              skuCode: "ITC",
              orderedQty: "1",
              issuedQty: "1",
              unitPrice: "5000",
              lineTotal: "5000",
              supplyTypeSnapshot: "services",
              taxRate: "18",
              uom: "NOS",
            },
          ],
        }}
        inventory={[
          {
            itemId: "nut-1",
            facilities: [
              {
                facilityId: "warehouse",
                facilityName: "Warehouse",
                onHand: "10.000",
              },
              {
                facilityId: "store",
                facilityName: "Store",
                onHand: "8.000",
              },
            ],
          },
        ]}
        items={[
          {
            id: "nut-1",
            skuCode: "NUT",
            skuName: "Nut",
            itemType: "accessory",
            isStockItem: true,
            status: "active",
            uom: "NOS",
          } as never,
        ]}
        slipIds={["slip-1"]}
        selectedLineIds={["service-1"]}
        issuedSlips={[
          {
            id: "slip-1",
            sales_order_id: "so-1",
            reference_id: "reference-1",
            slip_number: "dc-1",
            kind: "dc",
            status: "issued",
            issue_date: "2026-12-22",
            expected_return_date: null,
            services_billed: false,
            created_at: "2026-12-22T00:00:00Z",
            remarks: null,
            follow_up_activity_id: null,
            lines: [
              {
                id: "slip-line-1",
                sales_order_line_id: "service-1",
                item_id: "svc-1",
                item_name: "ITC",
                uom: "NOS",
                line_kind: "service",
                qty: "1.000",
                returned_qty: "0.000",
                billed_qty: "0.000",
                service_billed: false,
                no_accessories_used: false,
                allocations: [],
                accessories: [
                  {
                    facility_id: "store",
                    facility_name: "Store",
                    qty: "5.000",
                    item_id: "nut-1",
                    item_name: "Nut",
                    uom: "NOS",
                    returned_qty: "0.000",
                  },
                ],
              },
            ],
          },
        ]}
        cartLines={[
          {
            id: "service-1",
            pending_qty: "0",
            remaining_service_amount: "5000.00",
            available_facilities: [],
            issued_facilities: [],
          } as never,
        ]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    expect(screen.getByText("ITC · Service")).toBeInTheDocument();
    expect(
      screen.getByText("Already tagged on dc-1: Nut 5")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tag accessories (optional)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeEnabled();
    await user.click(
      screen.getByRole("button", { name: "Tag accessories (optional)" })
    );
    await user.click(screen.getByRole("checkbox", { name: "Nut" }));
    await user.click(screen.getByRole("button", { name: "Done" }));
    await user.type(
      screen.getByRole("textbox", {
        name: "Warehouse quantity for Nut under ITC",
      }),
      "3"
    );
    await user.click(screen.getByRole("button", { name: "Review Billing" }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        "/api/v1/sales-orders/so-1/final-orders/preview",
        expect.objectContaining({
          billing_scope: "slip",
          slip_ids: ["slip-1"],
          direct_lines: [],
          extra_slip_accessories: [
            {
              sales_slip_line_id: "slip-line-1",
              accessories: [
                { item_id: "nut-1", facility_id: "warehouse", qty: "3" },
              ],
            },
          ],
        })
      )
    );
  });

  it("disables Review Billing when Express Bill has nothing left to bill", () => {
    render(
      <SalesOrderFulfillmentDialog
        mode="express"
        order={{
          ...order,
          lines: [{ ...order.lines[0], orderedQty: "2", issuedQty: "2" }],
        }}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        issuedSlips={[]}
        cartLines={[
          {
            id: "line-1",
            pending_qty: "0",
            remaining_service_amount: "0.00",
            available_facilities: [
              {
                facility_id: "warehouse",
                facility_name: "Warehouse",
                qty: "4",
              },
              { facility_id: "store", facility_name: "Store", qty: "2" },
            ],
            issued_facilities: [],
          } as never,
        ]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeDisabled();
    expect(
      screen.getByText(
        "Nothing on this order can be billed. Issued quantities have been returned or already billed."
      )
    ).toBeVisible();
  });

  it("enables Review Billing for an eligible issued slip with no remaining direct quantity", async () => {
    post.mockResolvedValue({
      data: {
        total_amount: "1000.00",
        closes_order: true,
        lines: [
          {
            sales_order_line_id: "line-1",
            sales_slip_line_id: "slip-line-1",
            item_id: "item-1",
            item_name: "Pendant",
            uom: "PCS",
            source_kind: "dc",
            source_number: "dc-1",
            qty: "2.000",
            unit_price: "500.00",
            tax_rate: "18.00",
            line_total: "1000.00",
            remaining_service_amount: null,
            service_amount_locked: false,
          },
        ],
      },
    });
    const user = userEvent.setup();
    render(
      <SalesOrderFulfillmentDialog
        mode="express"
        order={{
          ...order,
          lines: [{ ...order.lines[0], orderedQty: "2", issuedQty: "2" }],
        }}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        issuedSlips={[
          {
            id: "slip-1",
            sales_order_id: "so-1",
            reference_id: "reference-1",
            slip_number: "dc-1",
            kind: "dc",
            status: "issued",
            issue_date: "2026-12-22",
            expected_return_date: null,
            services_billed: false,
            created_at: "2026-12-22T00:00:00Z",
            remarks: null,
            follow_up_activity_id: null,
            lines: [
              {
                id: "slip-line-1",
                sales_order_line_id: "line-1",
                item_id: "item-1",
                item_name: "Pendant",
                uom: "PCS",
                line_kind: "goods",
                qty: "2.000",
                returned_qty: "0.000",
                billed_qty: "0.000",
                service_billed: false,
                no_accessories_used: true,
                allocations: [
                  {
                    facility_id: "warehouse",
                    facility_name: "Warehouse",
                    qty: "2.000",
                  },
                ],
                accessories: [],
              },
            ],
          },
        ]}
        cartLines={[
          {
            id: "line-1",
            pending_qty: "0",
            remaining_service_amount: "0.00",
            available_facilities: [
              {
                facility_id: "warehouse",
                facility_name: "Warehouse",
                qty: "4",
              },
              { facility_id: "store", facility_name: "Store", qty: "2" },
            ],
            issued_facilities: [
              {
                facility_id: "warehouse",
                facility_name: "Warehouse",
                qty: "2.000",
              },
            ],
          } as never,
        ]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Review Billing" }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        "/api/v1/sales-orders/so-1/final-orders/preview",
        expect.objectContaining({
          billing_scope: "sales_order",
        })
      )
    );
  });

  it("enables Review Billing when Express Bill combines an issued slip and a direct allocation", async () => {
    post.mockResolvedValue({
      data: {
        total_amount: "2000.00",
        closes_order: true,
        lines: [],
      },
    });
    const user = userEvent.setup();
    render(
      <SalesOrderFulfillmentDialog
        mode="express"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        issuedSlips={[
          {
            id: "slip-1",
            sales_order_id: "so-1",
            reference_id: "reference-1",
            slip_number: "dc-1",
            kind: "dc",
            status: "issued",
            issue_date: "2026-12-22",
            expected_return_date: null,
            services_billed: false,
            created_at: "2026-12-22T00:00:00Z",
            remarks: null,
            follow_up_activity_id: null,
            lines: [
              {
                id: "slip-line-1",
                sales_order_line_id: "line-1",
                item_id: "item-1",
                item_name: "Pendant",
                uom: "PCS",
                line_kind: "goods",
                qty: "2.000",
                returned_qty: "0.000",
                billed_qty: "0.000",
                service_billed: false,
                no_accessories_used: true,
                allocations: [
                  {
                    facility_id: "warehouse",
                    facility_name: "Warehouse",
                    qty: "2.000",
                  },
                ],
                accessories: [],
              },
            ],
          },
        ]}
        cartLines={[
          {
            id: "line-1",
            pending_qty: "2",
            remaining_service_amount: "0.00",
            available_facilities: [
              {
                facility_id: "warehouse",
                facility_name: "Warehouse",
                qty: "4",
              },
              { facility_id: "store", facility_name: "Store", qty: "2" },
            ],
            issued_facilities: [
              {
                facility_id: "warehouse",
                facility_name: "Warehouse",
                qty: "2.000",
              },
            ],
          } as never,
        ]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    await user.type(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" }),
      "1"
    );
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Review Billing" }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        "/api/v1/sales-orders/so-1/final-orders/preview",
        expect.objectContaining({
          billing_scope: "sales_order",
        })
      )
    );
  });
});
