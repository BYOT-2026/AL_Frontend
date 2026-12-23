import type { Approval } from "@/features/approval/model/approval.types";

/**
 * The list already scopes rows to the requester and their superiors.
 * A pending row requested by the current user cannot be decided by that user.
 */
export function canDecideApprovalRequest(
  approval: Pick<Approval, "status" | "requestedBy">,
  currentUserId: string | null | undefined
): boolean {
  if (approval.status.trim().toLowerCase() !== "pending") return false;
  const actorId = currentUserId?.trim() ?? "";
  if (!actorId) return false;
  return approval.requestedBy !== actorId;
}
