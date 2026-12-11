import { z } from "zod";

/** Stock masters, parties, items — `active` | `disabled` (replaces legacy `inactive`). */
export const masterActiveDisabledStatusSchema = z.enum(["active", "disabled"]);

export type MasterActiveDisabledStatus = z.infer<
  typeof masterActiveDisabledStatusSchema
>;

/** Leads and temp-items (Mocks) — backend-owned transitions. */
export const leadAndMockStatusSchema = z.enum(["active", "converted"]);

export type LeadAndMockStatus = z.infer<typeof leadAndMockStatusSchema>;

export function parseMasterActiveDisabledStatus(
  status: string | null | undefined
): MasterActiveDisabledStatus {
  const normalized = (status ?? "").trim().toLowerCase();
  if (normalized === "disabled" || normalized === "inactive") {
    return "disabled";
  }
  return "active";
}

export function formatMasterActiveDisabledStatus(
  status: string | null | undefined
): string {
  if (status == null || status.trim() === "") return "—";
  return parseMasterActiveDisabledStatus(status) === "disabled"
    ? "Disabled"
    : "Active";
}

export function parseLeadAndMockStatus(
  status: string | null | undefined
): LeadAndMockStatus {
  const normalized = (status ?? "").trim().toLowerCase();
  if (normalized === "converted") return "converted";
  return "active";
}

export function isActiveLeadOrMock(status: string | null | undefined): boolean {
  return parseLeadAndMockStatus(status) === "active";
}

export function formatLeadAndMockStatus(status: string | null | undefined): string {
  if (status == null || status.trim() === "") return "—";
  const normalized = status.trim().toLowerCase();
  if (normalized === "active") return "Active";
  if (normalized === "converted") return "Converted";
  return status.charAt(0).toUpperCase() + status.slice(1);
}