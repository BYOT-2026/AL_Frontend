import type { FacilityKind } from "@/features/facility/model/facility.types";

export function formatFacilityKind(kind: FacilityKind | string): string {
  if (kind === "store") return "Store";
  if (kind === "warehouse") return "Warehouse";
  return kind;
}