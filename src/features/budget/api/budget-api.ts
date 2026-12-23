import {
  budgetDetailDtoSchema,
  budgetLedgerDtoSchema,
  budgetListDtoSchema,
  normalizeBudgetCard,
  normalizeBudgetLedgerEntry,
  normalizeSaleExpense,
  saleExpenseDtoSchema,
  saleExpenseListDtoSchema,
  saleExpenseSummaryDtoSchema,
  userExpenseDtoSchema,
  type BudgetCard,
  type BudgetLedgerEntry,
  type SaleExpenseKpi,
  type SaleExpenseRow,
} from "@/features/budget/model/budget.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

function unexpected(message: string, data: unknown, issues: unknown) {
  return createApiError({
    category: "unexpected",
    message,
    retryable: false,
    cause: { data, issues },
  });
}

export async function listBudgets(q?: string): Promise<BudgetCard[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>("/api/v1/budgets", {
    query: q?.trim() ? { q: q.trim() } : undefined,
  });
  const parsed = budgetListDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw unexpected(
      "Budget list payload was unexpected",
      data,
      parsed.error.issues
    );
  }
  return parsed.data.items.map(normalizeBudgetCard);
}

export async function upsertBudget(input: {
  userId: string;
  allocatedAmount: string;
  allocationDate?: string;
  reason?: string;
}): Promise<void> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>("/api/v1/budgets", {
    user_id: input.userId,
    allocated_amount: input.allocatedAmount,
    ...(input.allocationDate ? { allocation_date: input.allocationDate } : {}),
    ...(input.reason ? { reason: input.reason } : {}),
  });
  const parsed = budgetDetailDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw unexpected(
      "Budget save payload was unexpected",
      data,
      parsed.error.issues
    );
  }
}

export async function listBudgetLedger(input: {
  q?: string;
  limit: number;
  offset: number;
}): Promise<{ items: BudgetLedgerEntry[]; total: number }> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>("/api/v1/budgets/ledger", {
    query: {
      limit: input.limit,
      offset: input.offset,
      ...(input.q?.trim() ? { q: input.q.trim() } : {}),
    },
  });
  const parsed = budgetLedgerDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw unexpected(
      "Budget ledger payload was unexpected",
      data,
      parsed.error.issues
    );
  }
  return {
    items: parsed.data.items.map(normalizeBudgetLedgerEntry),
    total: parsed.data.total,
  };
}

export async function createUserExpense(input: {
  userId: string;
  expenseDate: string;
  category: string;
  amount: string;
  remarks?: string;
}): Promise<void> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>("/api/v1/user-expenses", {
    user_id: input.userId,
    expense_date: input.expenseDate,
    category: input.category,
    amount: input.amount,
    remarks: input.remarks?.trim() ? input.remarks.trim() : null,
  });
  const parsed = userExpenseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw unexpected(
      "Expense payload was unexpected",
      data,
      parsed.error.issues
    );
  }
}

export async function listSaleExpenses(input: {
  q?: string;
  limit: number;
  offset: number;
}): Promise<{ items: SaleExpenseRow[]; total: number }> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>("/api/v1/sale-expenses", {
    query: {
      limit: input.limit,
      offset: input.offset,
      ...(input.q?.trim() ? { q: input.q.trim() } : {}),
    },
  });
  const parsed = saleExpenseListDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw unexpected(
      "Sale expense list payload was unexpected",
      data,
      parsed.error.issues
    );
  }
  return {
    items: parsed.data.items.map(normalizeSaleExpense),
    total: parsed.data.total,
  };
}

export async function listSaleExpenseSummary(
  q?: string
): Promise<SaleExpenseKpi[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>("/api/v1/sale-expenses/summary", {
    query: q?.trim() ? { q: q.trim() } : undefined,
  });
  const parsed = saleExpenseSummaryDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw unexpected(
      "Sale expense summary payload was unexpected",
      data,
      parsed.error.issues
    );
  }
  return parsed.data.items.map((item) => ({
    salesExecutiveName: item.sales_executive_name,
    outstandingAmount: item.outstanding_amount,
  }));
}

export async function markSaleExpensePaid(expenseId: string): Promise<void> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(
    `/api/v1/sale-expenses/${encodeURIComponent(expenseId)}/mark-paid`
  );
  const parsed = saleExpenseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw unexpected(
      "Sale expense payload was unexpected",
      data,
      parsed.error.issues
    );
  }
}
