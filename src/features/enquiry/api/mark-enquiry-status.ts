import { updateEnquiryById } from "@/features/enquiry/api/update-enquiry";
import type { EnquiryDetail } from "@/features/enquiry/model/enquiry.types";
import { ENQUIRY_WIRE_STATUS_CANCELLED } from "@/features/enquiry/model/enquiry-status-wire";

export async function markEnquiryCancelledById(
  enquiryId: string,
  reasonCode: string
): Promise<EnquiryDetail> {
  const reason = reasonCode.trim();
  return updateEnquiryById(enquiryId, {
    status: ENQUIRY_WIRE_STATUS_CANCELLED,
    reason,
  });
}