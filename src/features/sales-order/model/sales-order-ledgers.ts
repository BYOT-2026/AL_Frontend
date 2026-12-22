import { z } from "zod";
import type { components } from "@/lib/api-types";
type Schemas = components["schemas"];

const page = { total: z.number(), limit: z.number(), offset: z.number() };
const identity = {
  document_id: z.string(),
  document_number: z.string(),
  event_date: z.string(),
  created_at: z.string(),
};

export const quantityLedgerSchema = z.object({
  ...page,
  items: z.array(
    z.object({
      ...identity,
      entry_type: z.enum([
        "dc",
        "sample",
        "final_order",
        "material_return",
        "sales_return",
      ]),
      item_id: z.string(),
      item_name: z.string(),
      uom: z.string().nullable(),
      issued: z.string(),
      returned: z.string(),
      billed: z.string(),
      net: z.string(),
      unbilled: z.string(),
      facilities: z.array(
        z.object({
          facility_id: z.string(),
          facility_name: z.string(),
          issued: z.string(),
          returned: z.string(),
        })
      ),
    })
  ),
}) satisfies z.ZodType<Schemas["QuantityLedgerResponse"]>;

export const billingLedgerSchema = z.object({
  ...page,
  net_balance: z.string(),
  items: z.array(
    z.object({
      ...identity,
      entry_type: z.enum(["final_order", "payment", "refund", "credit_note"]),
      status: z.string(),
      particulars: z.string(),
      billed: z.string().nullable(),
      money_in: z.string().nullable(),
      money_out: z.string().nullable(),
      adjustment: z.string().nullable(),
      balance: z.string().nullable(),
      stock_return_id: z.string().nullable(),
      tally_invoice_no: z.string().nullable(),
    })
  ),
}) satisfies z.ZodType<Schemas["BillingLedgerResponse"]>;

export const expenseLedgerSchema = z.object({
  ...page,
  total_active: z.string(),
  items: z.array(
    z.object({
      id: z.string(),
      expense_number: z.string(),
      reference_id: z.string(),
      sales_order_id: z.string().nullable(),
      sales_order_number: z.string().nullable().optional(),
      customer_name: z.string().nullable().optional(),
      sales_executive_name: z.string().nullable().optional(),
      category: z.string(),
      expense_date: z.string(),
      amount: z.string(),
      running_total: z.string().nullable().optional(),
      remarks: z.string().nullable(),
      status: z.string(),
      payment_status: z.string(),
      paid_at: z.string().nullable(),
      paid_by: z.string().nullable(),
      created_at: z.string(),
      created_by: z.string().nullable(),
      updated_at: z.string(),
      updated_by: z.string().nullable(),
    })
  ),
}) satisfies z.ZodType<Schemas["SaleExpenseLedgerResponse"]>;
