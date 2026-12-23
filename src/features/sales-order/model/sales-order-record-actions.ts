import { z } from "zod";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import {
  duplicateReturnLineMessage,
  RETURN_DUPLICATE_ITEM_FACILITY_MESSAGE,
} from "@/features/sales-order/model/sales-order-return-uniqueness";

export type SalesOrderRecordAction = "payment" | "return" | "expense";

export const saleFinanceFormSchema = z.object({
  amount: z
    .string()
    .trim()
    .refine(
      (value) =>
        /^\d+(?:\.\d{1,2})?$/.test(value) && isPositiveInventoryQty(value),
      "Enter a positive amount with up to two decimal places."
    ),
  date: z.iso.date(),
  category: z
    .string()
    .trim()
    .min(1, "Enter a payment mode or sale expense category.")
    .max(120),
  reference: z.string().trim().max(500),
  remarks: z.string().trim().max(2000),
});

export const stockReturnFormSchema = z.object({
  kind: z.enum(["material_return", "sales_return"]),
  date: z.iso.date(),
  remarks: z.string().trim().max(2000),
  lines: z
    .array(
      z.object({
        itemId: z.string().min(1, "Select an item."),
        facilityId: z.string().min(1, "Select a facility."),
        quantity: z
          .string()
          .trim()
          .refine(isPositiveInventoryQty, "Enter a positive quantity."),
      })
    )
    .min(1)
    .max(100)
    .superRefine((lines, context) => {
      if (duplicateReturnLineMessage(lines, "", ""))
        context.addIssue({
          code: "custom",
          message: RETURN_DUPLICATE_ITEM_FACILITY_MESSAGE,
        });
    }),
});

export type SaleFinanceForm = z.infer<typeof saleFinanceFormSchema>;
export type StockReturnForm = z.infer<typeof stockReturnFormSchema>;
