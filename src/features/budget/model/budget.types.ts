import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

const moneySchema = z.string();

export const budgetCardDtoSchema = z.object({
  id: apiIdSchema,
  budget_number: z.string(),
  user_id: apiIdSchema,
  user_name: z.string(),
  allocated_amount: moneySchema,
  spent: moneySchema,
  remaining: moneySchema,
  allocation_date: z.string(),
  status: z.enum(["active", "closed"]),
  remarks: z.string().nullable(),
  created_at: z.string(),
  created_by: apiIdSchema.nullable(),
  updated_at: z.string(),
  updated_by: apiIdSchema.nullable(),
});

export const budgetListDtoSchema = z.object({
  items: z.array(budgetCardDtoSchema),
});

export const budgetRevisionDtoSchema = z.object({
  id: apiIdSchema,
  budget_id: apiIdSchema,
  revision_no: z.number(),
  revision_number: z.string(),
  previous_amount: moneySchema,
  new_amount: moneySchema,
  delta_amount: moneySchema,
  revision_date: z.string(),
  reason: z.string().nullable(),
  revised_at: z.string(),
  revised_by: apiIdSchema.nullable(),
});

export const budgetDetailDtoSchema = budgetCardDtoSchema.extend({
  revisions: z.array(budgetRevisionDtoSchema),
});

export const budgetLedgerEntryDtoSchema = z.object({
  id: apiIdSchema,
  entry_type: z.enum(["allocation", "adjustment", "expense"]),
  document_number: z.string(),
  budget_id: apiIdSchema,
  user_id: apiIdSchema,
  user_name: z.string(),
  date: z.string(),
  amount: moneySchema,
  category: z.string().nullable(),
  remarks: z.string().nullable(),
  created_at: z.string(),
});

export const budgetLedgerDtoSchema = z.object({
  items: z.array(budgetLedgerEntryDtoSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
});

export const userExpenseDtoSchema = z.object({
  id: apiIdSchema,
  expense_number: z.string(),
  budget_id: apiIdSchema,
  user_id: apiIdSchema,
  expense_date: z.string(),
  category: z.string(),
  amount: moneySchema,
  remarks: z.string().nullable(),
  status: z.enum(["active", "cancelled"]),
  created_at: z.string(),
  created_by: apiIdSchema.nullable(),
  updated_at: z.string(),
  updated_by: apiIdSchema.nullable(),
});

export const saleExpenseDtoSchema = z.object({
  id: apiIdSchema,
  expense_number: z.string(),
  reference_id: apiIdSchema,
  sales_order_id: apiIdSchema.nullable(),
  sales_order_number: z.string().nullable().optional(),
  stage: z.string().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  sales_executive_name: z.string().nullable().optional(),
  category: z.string(),
  expense_date: z.string(),
  amount: moneySchema,
  remarks: z.string().nullable(),
  status: z.string(),
  payment_status: z.string(),
});

export const saleExpenseListDtoSchema = z.object({
  items: z.array(saleExpenseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const saleExpenseSummaryDtoSchema = z.object({
  items: z.array(
    z.object({
      sales_executive_id: apiIdSchema.nullable(),
      sales_executive_name: z.string(),
      outstanding_amount: moneySchema,
    })
  ),
});

export type BudgetCard = {
  id: string;
  budgetNumber: string;
  userId: string;
  userName: string;
  allocatedAmount: string;
  spent: string;
  remaining: string;
  allocationDate: string;
  status: "active" | "closed";
  remarks: string | null;
};

export type BudgetLedgerEntry = {
  id: string;
  entryType: "allocation" | "adjustment" | "expense";
  documentNumber: string;
  userName: string;
  date: string;
  amount: string;
  category: string | null;
  remarks: string | null;
};

export type SaleExpenseRow = {
  id: string;
  expenseNumber: string;
  salesOrderNumber: string | null;
  stage: string | null;
  customerName: string | null;
  salesExecutiveName: string | null;
  category: string;
  expenseDate: string;
  amount: string;
  remarks: string | null;
  status: string;
  paymentStatus: string;
};

export type SaleExpenseKpi = {
  salesExecutiveName: string;
  outstandingAmount: string;
};

export function normalizeBudgetCard(
  dto: z.infer<typeof budgetCardDtoSchema>
): BudgetCard {
  return {
    id: dto.id,
    budgetNumber: dto.budget_number,
    userId: dto.user_id,
    userName: dto.user_name,
    allocatedAmount: dto.allocated_amount,
    spent: dto.spent,
    remaining: dto.remaining,
    allocationDate: dto.allocation_date,
    status: dto.status,
    remarks: dto.remarks,
  };
}

export function normalizeBudgetLedgerEntry(
  dto: z.infer<typeof budgetLedgerEntryDtoSchema>
): BudgetLedgerEntry {
  return {
    id: dto.id,
    entryType: dto.entry_type,
    documentNumber: dto.document_number,
    userName: dto.user_name,
    date: dto.date,
    amount: dto.amount,
    category: dto.category,
    remarks: dto.remarks,
  };
}

export function normalizeSaleExpense(
  dto: z.infer<typeof saleExpenseDtoSchema>
): SaleExpenseRow {
  return {
    id: dto.id,
    expenseNumber: dto.expense_number,
    salesOrderNumber: dto.sales_order_number ?? null,
    stage: dto.stage?.trim() ? dto.stage.trim() : null,
    customerName: dto.customer_name ?? null,
    salesExecutiveName: dto.sales_executive_name ?? null,
    category: dto.category,
    expenseDate: dto.expense_date,
    amount: dto.amount,
    remarks: dto.remarks,
    status: dto.status,
    paymentStatus: dto.payment_status,
  };
}
