export const ENQUIRY_API = {
  list: "/api/v1/enquiry-orders",
  create: "/api/v1/enquiry-orders",
  byId: (enquiryId: string) =>
    `/api/v1/enquiry-orders/${encodeURIComponent(enquiryId)}`,
  byReference: (referenceId: string) =>
    `/api/v1/by-reference/${encodeURIComponent(referenceId)}`,
  items: (enquiryId: string) =>
    `/api/v1/enquiry-orders/${encodeURIComponent(enquiryId)}/items`,
  submit: (enquiryId: string) =>
    `/api/v1/enquiry-orders/${encodeURIComponent(enquiryId)}/submit`,
  extractions: (enquiryId: string) =>
    `/api/v1/enquiry-orders/${encodeURIComponent(enquiryId)}/extractions`,
  retryExtraction: (extractionId: string) =>
    `/api/v1/extractions/${encodeURIComponent(extractionId)}/retry`,
  uploadRequirements: "/api/v1/upload-requirements",
} as const;