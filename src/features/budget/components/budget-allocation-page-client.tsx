"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { PageContainer } from "@/components/layouts/page";
import { RemarksTableCell } from "@/components/shared/remarks-table-cell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { BudgetAllocateDialog } from "@/features/budget/components/budget-allocate-dialog";
import { RecordGeneralExpensePanel } from "@/features/budget/components/record-general-expense-panel";
import {
  createUserExpense,
  listBudgetLedger,
  listBudgets,
  listSaleExpenseSummary,
  listSaleExpenses,
  markSaleExpensePaid,
} from "@/features/budget/api/budget-api";
import {
  budgetLedgerCategory,
  formatBudgetDate,
  formatBudgetMoney,
  isNegativeMoney,
  signedBudgetLedgerAmount,
} from "@/features/budget/model/format-budget";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { ERP_LIST_PAGE_SIZE, listOffsetFromPage } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";
import { OVERVIEW_DASHBOARD_ROUTE } from "@/lib/routes/master-routes";
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date()
  );

export function BudgetAllocationPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const { user, hasPermission, isBootstrapping } = useAuth();
  const canManage = hasPermission("budget.manage");
  const canLog = hasPermission("budget.log");
  const allowed = canManage || canLog;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const urlQ = searchParams.get("q") ?? "";
  const tab = searchParams.get("tab") === "sale" ? "sale" : "general";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const replaceUrl = React.useCallback(
    (patch: { q?: string; tab?: string; page?: number }) => {
      const params = new URLSearchParams();
      const nextQ = patch.q ?? urlQ;
      const nextTab = patch.tab ?? tab;
      const nextPage = patch.page ?? page;
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextTab === "sale") params.set("tab", "sale");
      if (nextPage > 1) params.set("page", String(nextPage));
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [page, pathname, router, tab, urlQ]
  );

  const { searchInput, setSearchInput } = useDebouncedListSearchQuery({
    urlQ,
    onCommit: (q) => replaceUrl({ q, page: 1 }),
  });

  const [allocateOpen, setAllocateOpen] = React.useState(false);
  const [expenseOpen, setExpenseOpen] = React.useState(false);
  const [assignee, setAssignee] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [date, setDate] = React.useState(today);
  const [category, setCategory] = React.useState("");
  const [remarks, setRemarks] = React.useState("");

  const enabled = queriesEnabled && allowed;
  const budgetsQuery = useQuery({
    queryKey: createQueryKey("budgets", "list", { q: urlQ }),
    enabled,
    queryFn: () => listBudgets(urlQ),
  });
  const ledgerQuery = useQuery({
    queryKey: createQueryKey("budgets", "ledger", {
      q: urlQ,
      page,
    }),
    enabled: enabled && tab === "general",
    queryFn: () =>
      listBudgetLedger({
        q: urlQ,
        limit: ERP_LIST_PAGE_SIZE,
        offset: listOffsetFromPage(page, ERP_LIST_PAGE_SIZE),
      }),
  });
  const saleQuery = useQuery({
    queryKey: createQueryKey("sale-expenses", "list", { q: urlQ, page }),
    enabled: enabled && tab === "sale",
    queryFn: () =>
      listSaleExpenses({
        q: urlQ,
        limit: ERP_LIST_PAGE_SIZE,
        offset: listOffsetFromPage(page, ERP_LIST_PAGE_SIZE),
      }),
  });
  const saleSummaryQuery = useQuery({
    queryKey: createQueryKey("sale-expenses", "summary", { q: urlQ }),
    enabled: enabled && tab === "sale",
    queryFn: () => listSaleExpenseSummary(urlQ),
  });

  const expenseMutation = useMutation({
    mutationFn: createUserExpense,
    onSuccess: async () => {
      toast.success("Expense recorded.");
      setExpenseOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
    onError: (error) => {
      toast.error("Could not record expense", {
        description: userFacingApiMessage(error),
      });
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: markSaleExpensePaid,
    onSuccess: async () => {
      toast.success("Expense marked as paid.");
      await queryClient.invalidateQueries({ queryKey: ["sale-expenses"] });
    },
    onError: (error) => {
      toast.error("Could not mark expense as paid", {
        description: userFacingApiMessage(error),
      });
    },
  });

  React.useEffect(() => {
    if (isBootstrapping || allowed) return;
    router.replace(OVERVIEW_DASHBOARD_ROUTE);
  }, [allowed, isBootstrapping, router]);

  if (isBootstrapping || !allowed) return null;

  const budgets = budgetsQuery.data ?? [];
  const ledgerTotal = ledgerQuery.data?.total ?? 0;
  const saleTotal = saleQuery.data?.total ?? 0;
  const pageCount = Math.max(
    1,
    Math.ceil((tab === "sale" ? saleTotal : ledgerTotal) / ERP_LIST_PAGE_SIZE)
  );

  return (
    <>
      <DashboardChrome
        actions={
          tab === "general" ? (
            <div className="flex w-full min-w-0 flex-wrap justify-end gap-2 md:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={budgets.length === 0}
                onClick={() => {
                  setAssignee(canManage ? "" : (user?.id ?? ""));
                  setAmount("");
                  setDate(today());
                  setCategory("");
                  setRemarks("");
                  setExpenseOpen(true);
                }}
              >
                Record general expense
              </Button>
              {canManage ? (
                <Button
                  type="button"
                  variant="saveSubmit"
                  size="sm"
                  onClick={() => setAllocateOpen(true)}
                >
                  Allocate budget
                </Button>
              ) : null}
            </div>
          ) : null
        }
      />
      <BudgetAllocateDialog
        open={allocateOpen}
        onOpenChange={setAllocateOpen}
      />
      <PageContainer>
        <div className="space-y-6">
          <ListSearchInput
            placeholder="Search budgets and expenses..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="max-w-sm"
            aria-label="Search budgets and expenses"
          />
          <Tabs
            value={tab}
            onValueChange={(value) =>
              replaceUrl({
                tab: value === "sale" ? "sale" : "general",
                page: 1,
              })
            }
          >
            <TabsList variant="line">
              <TabsTrigger value="general">General Expenses</TabsTrigger>
              <TabsTrigger value="sale">Sale Expenses</TabsTrigger>
            </TabsList>
            <TabsContent value={tab} className="mt-3 space-y-4">
              <section
                aria-label={
                  tab === "sale" ? "Sale expense summary" : "Budget summary"
                }
                className="border-border/60 bg-background/35 min-h-36 rounded-lg border p-4"
              >
                {tab === "sale" ? (
                  (saleSummaryQuery.data ?? []).length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                      {(saleSummaryQuery.data ?? []).map((kpi) => (
                        <div key={kpi.salesExecutiveName} className="space-y-3">
                          <h2 className="text-sm font-semibold">
                            {kpi.salesExecutiveName}
                          </h2>
                          <dl className="tabular-nums">
                            <dt className="text-muted-foreground text-xs">
                              Outstanding Expenses
                            </dt>
                            <dd className="text-xl font-semibold">
                              {formatBudgetMoney(kpi.outstandingAmount)}
                            </dd>
                          </dl>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      No sales expense KPIs found.
                    </p>
                  )
                ) : budgets.length > 0 ? (
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    {budgets.map((budget) => (
                      <div key={budget.id} className="space-y-3">
                        <h2 className="text-sm font-semibold">
                          {budget.userName}
                        </h2>
                        <dl className="space-y-2 text-sm tabular-nums">
                          <div>
                            <dt className="text-muted-foreground text-xs">
                              Allocated Budget
                            </dt>
                            <dd className="text-xl font-semibold">
                              {formatBudgetMoney(budget.allocatedAmount)}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt>Spent</dt>
                            <dd>{formatBudgetMoney(budget.spent)}</dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt>Remaining</dt>
                            <dd
                              className={
                                isNegativeMoney(budget.remaining)
                                  ? "text-destructive"
                                  : undefined
                              }
                            >
                              {formatBudgetMoney(budget.remaining)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No user budgets allocated yet.
                  </p>
                )}
              </section>

              {budgetsQuery.isError ||
              ledgerQuery.isError ||
              saleQuery.isError ? (
                <EmptyState
                  title="Could not load budget allocation"
                  description={userFacingApiMessage(
                    budgetsQuery.error ?? ledgerQuery.error ?? saleQuery.error
                  )}
                />
              ) : (
                <section className="border-border/60 bg-background/35 space-y-4 rounded-lg border p-4">
                  {tab === "general" && expenseOpen ? (
                    <RecordGeneralExpensePanel
                      canManage={canManage}
                      budgets={budgets}
                      userId={assignee}
                      date={date}
                      category={category}
                      amount={amount}
                      remarks={remarks}
                      pending={expenseMutation.isPending}
                      onUserIdChange={setAssignee}
                      onDateChange={setDate}
                      onCategoryChange={setCategory}
                      onAmountChange={setAmount}
                      onRemarksChange={setRemarks}
                      onClose={() => setExpenseOpen(false)}
                      onSubmit={() => {
                        expenseMutation.mutate({
                          userId: assignee,
                          expenseDate: date,
                          category: category.trim(),
                          amount,
                          remarks,
                        });
                      }}
                    />
                  ) : null}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-left">ID</TableHead>
                        <TableHead className="text-left">
                          {tab === "sale" ? "Stage ID" : "User"}
                        </TableHead>
                        {tab === "sale" ? (
                          <>
                            <TableHead>Sales Executive</TableHead>
                            <TableHead>Customer</TableHead>
                          </>
                        ) : null}
                        <TableHead>Category</TableHead>
                        <TableHead className="text-left">Remarks</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Date</TableHead>
                        {tab === "sale" ? (
                          <TableHead>Payment Status</TableHead>
                        ) : null}
                        {tab === "sale" ? (
                          <TableHead>
                            <span className="sr-only">Actions</span>
                          </TableHead>
                        ) : null}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tab === "general"
                        ? (ledgerQuery.data?.items ?? []).map((entry) => (
                            <TableRow key={entry.id}>
                              <TableCell className="text-left">
                                {entry.documentNumber.toUpperCase()}
                              </TableCell>
                              <TableCell className="text-left">
                                {entry.userName}
                              </TableCell>
                              <TableCell>
                                {budgetLedgerCategory(entry)}
                              </TableCell>
                              <RemarksTableCell
                                remarks={entry.remarks}
                                cellClassName="text-left"
                              />
                              <TableCell className="text-right tabular-nums">
                                {signedBudgetLedgerAmount(entry)}
                              </TableCell>
                              <TableCell>
                                {formatBudgetDate(entry.date)}
                              </TableCell>
                            </TableRow>
                          ))
                        : (saleQuery.data?.items ?? []).map((entry) => (
                            <TableRow key={entry.id}>
                              <TableCell className="text-left">
                                {entry.expenseNumber.toUpperCase()}
                              </TableCell>
                              <TableCell className="text-left">
                                {(
                                  entry.stage ?? entry.salesOrderNumber
                                )?.toUpperCase() || "—"}
                              </TableCell>
                              <TableCell>
                                {entry.salesExecutiveName || "Unassigned"}
                              </TableCell>
                              <TableCell>{entry.customerName || "—"}</TableCell>
                              <TableCell>{entry.category}</TableCell>
                              <RemarksTableCell
                                remarks={entry.remarks}
                                cellClassName="text-left"
                              />
                              <TableCell className="text-right tabular-nums">
                                {formatBudgetMoney(entry.amount)}
                              </TableCell>
                              <TableCell>
                                {formatBudgetDate(entry.expenseDate)}
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  status={
                                    entry.status.toLowerCase() === "cancelled"
                                      ? "Cancelled"
                                      : entry.paymentStatus.toLowerCase() ===
                                          "paid"
                                        ? "Paid"
                                        : "Unpaid"
                                  }
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                {entry.status.toLowerCase() === "active" &&
                                entry.paymentStatus.toLowerCase() !== "paid" ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={markPaidMutation.isPending}
                                    onClick={() =>
                                      markPaidMutation.mutate(entry.id)
                                    }
                                  >
                                    Mark as Paid
                                  </Button>
                                ) : null}
                              </TableCell>
                            </TableRow>
                          ))}
                      {(tab === "general"
                        ? (ledgerQuery.data?.items.length ?? 0)
                        : (saleQuery.data?.items.length ?? 0)) === 0 &&
                      !ledgerQuery.isLoading &&
                      !saleQuery.isLoading ? (
                        <TableRow>
                          <TableCell
                            colSpan={tab === "sale" ? 10 : 6}
                            className="text-muted-foreground py-6 text-center"
                          >
                            {urlQ
                              ? "No matching budget or expense entries."
                              : tab === "sale"
                                ? "No sale expenses recorded."
                                : "No budget or expense entries yet."}
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </TableBody>
                  </Table>
                  <Pagination
                    page={page}
                    pageCount={pageCount}
                    onPageChange={(next) => replaceUrl({ page: next })}
                  />
                </section>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </PageContainer>
    </>
  );
}
