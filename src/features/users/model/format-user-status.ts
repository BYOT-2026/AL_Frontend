/** Display labels for wire values `active` | `disabled` (API / forms). */
export function formatUserStatus(status: string): string {
  if (status === "active") return "Active";
  if (status === "disabled") return "Disabled";
  return status;
}