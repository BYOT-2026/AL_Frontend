import { describe, expect, it } from "vitest";

import {
  kanbanCardDtoSchema,
  normalizeKanbanCard,
} from "@/features/workflow/model/kanban.types";

const dto = {
  reference_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  document_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  document_number: "enq-1",
  document_status: "open",
  ref_name: "Site A",
  party_name: "Acme Lights",
  sales_executive_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  sales_executive_name: "Priya Shah",
  sales_executive_profile_url: "/media/avatars/priya.png",
  backup_executive_names: ["Rahul Mehta"],
  date: "2026-12-23",
  stage: "enquiry" as const,
  payment_status: null,
  tally_status: null,
  is_credited: true,
  created_at: "2026-12-23T10:00:00Z",
};

describe("normalizeKanbanCard", () => {
  it("keeps the sales executive profile URL and credit flag", () => {
    const parsed = kanbanCardDtoSchema.parse(dto);
    expect(normalizeKanbanCard(parsed)).toMatchObject({
      salesExecutiveProfileUrl: "/media/avatars/priya.png",
      isCredited: true,
    });
  });
});
