import { listFacilities } from "@/features/facility/api/list-facilities";
import type { Facility } from "@/features/facility/model/facility.types";

const PAGE_SIZE = 100;

/** Loads every facility for column layouts (paginates until `total` is reached). */
export async function listAllFacilities(): Promise<Facility[]> {
  const items: Facility[] = [];
  let offset = 0;

  while (true) {
    const page = await listFacilities({ limit: PAGE_SIZE, offset });
    items.push(...page.items);
    if (page.items.length === 0 || offset + page.items.length >= page.total) {
      break;
    }
    offset += PAGE_SIZE;
  }

  return items;
}