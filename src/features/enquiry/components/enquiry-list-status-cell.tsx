"use client";

import { EnquiryStatusBadge } from "@/features/enquiry/components/enquiry-status-badge";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";

export function EnquiryListStatusCell({ enquiry }: { enquiry: Enquiry }) {
  return (
    <EnquiryStatusBadge status={enquiry.status} reason={enquiry.reason} />
  );
}