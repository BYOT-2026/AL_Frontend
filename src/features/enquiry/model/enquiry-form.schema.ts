import { z } from "zod";

import { duplicateDocumentLineItemMessage } from "@/lib/document-line-uniqueness";
import {
  isPositiveInventoryQty,
  sanitizePositiveInventoryQtyInput,
} from "@/lib/inventory/inventory-qty-math";

export const ENQUIRY_DUPLICATE_ITEM_MESSAGE =
  "Each item can appear only once on an enquiry.";

export function isValidEnquiryPartyValue(value: string): boolean {
  return parseEnquiryPartyValue(value) !== null;
}

export function parseEnquiryPartyValue(
  value: string
): { kind: "customer" | "lead"; id: string } | null {
  const customerMatch = /^customer:([\da-f-]{36})$/i.exec(value.trim());
  if (customerMatch) {
    return { kind: "customer", id: customerMatch[1] };
  }
  const leadMatch = /^lead:([\da-f-]{36})$/i.exec(value.trim());
  if (leadMatch) {
    return { kind: "lead", id: leadMatch[1] };
  }
  return null;
}

export const enquiryLineFormSchema = z.object({
  clientKey: z.string(),
  serverLineId: z.string().optional(),
  catalogItemKey: z.string().optional(),
  qty: z.string().trim(),
  extractedItemName: z.string().optional(),
  extractedSkuCode: z.string().optional(),
  extractedQty: z.string().optional(),
  matchingStatus: z.string().optional(),
});

export const enquiryFormSchema = z
  .object({
    partyValue: z.string(),
    mobile: z.string(),
    partyTypeLabel: z.string(),
    salesExecutiveId: z.string().min(1, "Sales executive is required"),
    backupExecutiveIds: z.array(z.string().uuid()),
    referredBy: z.string().max(200, "Referred by is too long").optional(),
    isPosSale: z.boolean().optional(),
    reason: z.string().max(2000).optional(),
    lines: z.array(enquiryLineFormSchema).min(1, "Add at least one item"),
  })
  .superRefine((data, ctx) => {
    const duplicateMessage = duplicateDocumentLineItemMessage(
      data.lines.map((line) => line.catalogItemKey ?? ""),
      ENQUIRY_DUPLICATE_ITEM_MESSAGE
    );
    if (!duplicateMessage) return;
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: duplicateMessage,
      path: ["lines"],
    });
  });

export const enquirySubmitFormSchema = enquiryFormSchema.superRefine(
  (data, ctx) => {
    if (!isValidEnquiryPartyValue(data.partyValue)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select customer or lead",
        path: ["partyValue"],
      });
    }
    if (data.mobile.trim().length !== 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a 10-digit mobile number",
        path: ["mobile"],
      });
    }
    const salesId = data.salesExecutiveId.trim();
    if (
      salesId &&
      data.backupExecutiveIds.some((backupId) => backupId === salesId)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Backup executives cannot include the sales executive",
        path: ["backupExecutiveIds"],
      });
    }
    const hasCompleteLine = data.lines.some((line) => {
      const key = line.catalogItemKey?.trim() ?? "";
      return key !== "" && isPositiveInventoryQty(line.qty);
    });
    if (!hasCompleteLine) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Add at least one item with quantity greater than zero",
        path: ["lines"],
      });
    }
  }
);

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;
export type EnquiryLineFormValues = z.infer<typeof enquiryLineFormSchema>;

export function createEmptyEnquiryLine(): EnquiryLineFormValues {
  return {
    clientKey: crypto.randomUUID(),
    qty: "",
  };
}

/** New enquiry: preselect when the signed-in user is (or will be) in executive options. */
export function defaultSalesExecutiveIdForAuthUser(
  authUserId: string | undefined,
  executiveOptions: readonly { value: string }[]
): string {
  const id = authUserId?.trim() ?? "";
  if (id === "") return "";
  if (executiveOptions.length === 0) return id;
  return executiveOptions.some((option) => option.value === id) ? id : "";
}

export const ENQUIRY_FORM_DEFAULTS: Omit<EnquiryFormValues, "partyValue"> & {
  partyValue: string;
} = {
  partyValue: "",
  mobile: "",
  partyTypeLabel: "",
  salesExecutiveId: "",
  backupExecutiveIds: [],
  referredBy: "",
  isPosSale: false,
  reason: "",
  lines: [createEmptyEnquiryLine()],
};

export function sanitizeEnquiryLineQtyInput(raw: string): string {
  return sanitizePositiveInventoryQtyInput(raw);
}

export function parseCatalogItemKey(key: string | undefined): {
  kind: "item" | "temp" | null;
  id: string | null;
} {
  if (!key) return { kind: null, id: null };
  if (key.startsWith("item:")) {
    return { kind: "item", id: key.slice(5) };
  }
  if (key.startsWith("temp:")) {
    return { kind: "temp", id: key.slice(5) };
  }
  return { kind: null, id: null };
}

export function toCatalogItemKey(kind: "item" | "temp", id: string): string {
  return `${kind}:${id}`;
}
