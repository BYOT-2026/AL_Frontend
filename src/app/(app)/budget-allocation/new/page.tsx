import { redirect } from "next/navigation";

import { BUDGET_ALLOCATION_ROUTE } from "@/lib/routes/master-routes";

export const instant = false;

export default function BudgetAllocationNewPage() {
  redirect(BUDGET_ALLOCATION_ROUTE);
}
