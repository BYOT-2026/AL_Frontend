export function formatCustomerStatus(status: string): string {
  if (status === "active") return "Active";
  if (status === "inactive") return "Inactive";
  return status;
}