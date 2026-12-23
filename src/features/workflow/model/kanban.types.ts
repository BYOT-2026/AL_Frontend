import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const kanbanStageSchema = z.enum([
  "enquiry",
  "sales-quotation",
  "sales-order",
  "final-order",
  "lost",
]);

export type KanbanStage = z.infer<typeof kanbanStageSchema>;

export const kanbanPaymentStatusSchema = z.enum(["paid", "partial", "unpaid"]);
export const kanbanTallyStatusSchema = z.enum(["tagged", "pending"]);

export const kanbanCardDtoSchema = z.object({
  reference_id: apiIdSchema,
  document_id: apiIdSchema,
  document_number: z.string(),
  document_status: z.string(),
  ref_name: z.string(),
  party_name: z.string(),
  sales_executive_id: apiIdSchema.nullable(),
  sales_executive_name: z.string().nullable(),
  sales_executive_profile_url: z.string().nullable().optional(),
  backup_executive_names: z.array(z.string()),
  date: z.string(),
  stage: kanbanStageSchema,
  payment_status: kanbanPaymentStatusSchema.nullable(),
  tally_status: kanbanTallyStatusSchema.nullable(),
  is_credited: z.boolean().optional(),
  created_at: z.string(),
});

export const kanbanCountsDtoSchema = z.object({
  enquiry: z.number(),
  sales_quotation: z.number(),
  sales_order: z.number(),
  final_order: z.number(),
  lost: z.number(),
});

export const kanbanListDtoSchema = z.object({
  items: z.array(kanbanCardDtoSchema),
  counts: kanbanCountsDtoSchema,
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
});

export type KanbanCard = {
  referenceId: string;
  documentId: string;
  documentNumber: string;
  documentStatus: string;
  refName: string;
  partyName: string;
  salesExecutiveName: string | null;
  salesExecutiveProfileUrl: string | null;
  backupExecutiveNames: string[];
  date: string;
  stage: KanbanStage;
  paymentStatus: z.infer<typeof kanbanPaymentStatusSchema> | null;
  tallyStatus: z.infer<typeof kanbanTallyStatusSchema> | null;
  isCredited: boolean;
};

export type KanbanCounts = {
  enquiry: number;
  salesQuotation: number;
  salesOrder: number;
  finalOrder: number;
  lost: number;
};

export type KanbanListResult = {
  items: KanbanCard[];
  counts: KanbanCounts;
  total: number;
};

export function normalizeKanbanCard(
  dto: z.infer<typeof kanbanCardDtoSchema>
): KanbanCard {
  return {
    referenceId: dto.reference_id,
    documentId: dto.document_id,
    documentNumber: dto.document_number,
    documentStatus: dto.document_status,
    refName: dto.ref_name,
    partyName: dto.party_name,
    salesExecutiveName: dto.sales_executive_name,
    salesExecutiveProfileUrl: dto.sales_executive_profile_url ?? null,
    backupExecutiveNames: dto.backup_executive_names,
    date: dto.date,
    stage: dto.stage,
    paymentStatus: dto.payment_status,
    tallyStatus: dto.tally_status,
    isCredited: dto.is_credited ?? false,
  };
}

export function normalizeKanbanCounts(
  dto: z.infer<typeof kanbanCountsDtoSchema>
): KanbanCounts {
  return {
    enquiry: dto.enquiry,
    salesQuotation: dto.sales_quotation,
    salesOrder: dto.sales_order,
    finalOrder: dto.final_order,
    lost: dto.lost,
  };
}
