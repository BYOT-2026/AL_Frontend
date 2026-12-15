import { useMutation } from "@tanstack/react-query";

import { extractGrnInvoiceFromFile } from "@/features/grn/api/extract-grn-invoice";

export function useExtractGrnInvoice() {
  return useMutation({
    mutationFn: extractGrnInvoiceFromFile,
  });
}