import { z } from "zod";

import {
  isValidEnquiryPartyValue,
  parseEnquiryPartyValue,
} from "@/features/enquiry/model/enquiry-form.schema";

export const quotationHeaderFormSchema = z
  .object({
    partyValue: z.string(),
    mobile: z.string(),
    partyTypeLabel: z.string(),
    salesExecutiveId: z.string().min(1, "Sales executive is required"),
    backupExecutiveIds: z.array(z.string().uuid()),
    referredBy: z.string().max(200, "Referred by is too long").optional(),
    isPosSale: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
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
  });

export type QuotationHeaderFormValues = z.infer<typeof quotationHeaderFormSchema>;

export const QUOTATION_HEADER_DEFAULTS: QuotationHeaderFormValues = {
  partyValue: "",
  mobile: "",
  partyTypeLabel: "",
  salesExecutiveId: "",
  backupExecutiveIds: [],
  referredBy: "",
  isPosSale: false,
};

export function quotationHeaderFromPartyValue(
  partyValue: string,
  partyMeta?: { mobile?: string; typeLabel?: string }
): Pick<QuotationHeaderFormValues, "partyValue" | "mobile" | "partyTypeLabel"> {
  return {
    partyValue,
    mobile: partyMeta?.mobile ?? "",
    partyTypeLabel: partyMeta?.typeLabel ?? "",
  };
}

export { parseEnquiryPartyValue, isValidEnquiryPartyValue };