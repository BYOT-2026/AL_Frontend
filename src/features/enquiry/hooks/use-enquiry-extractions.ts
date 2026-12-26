import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getEnquiryExtractions } from "@/features/enquiry/api/get-enquiry-extractions";
import { retryEnquiryExtraction } from "@/features/enquiry/api/retry-enquiry-extraction";
import {
  isEnquiryExtractionPending,
  type EnquiryExtraction,
} from "@/features/enquiry/model/enquiry-extraction.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

const EXTRACTION_POLL_INTERVAL_MS = 3_000;

export function enquiryExtractionsQueryKey(enquiryId: string) {
  return createQueryKey("enquiry-orders", "extractions", enquiryId);
}

export function useEnquiryExtractions({
  enquiryId,
  enabled = true,
}: {
  enquiryId: string | undefined;
  enabled?: boolean;
}) {
  const id = enquiryId?.trim() ?? "";
  return useQuery({
    queryKey: enquiryExtractionsQueryKey(id),
    queryFn: ({ signal }) => getEnquiryExtractions(id, signal),
    enabled: Boolean(enabled && id),
    refetchInterval: (query) =>
      query.state.data?.some((item) => isEnquiryExtractionPending(item.status))
        ? EXTRACTION_POLL_INTERVAL_MS
        : false,
  });
}

export function useRetryEnquiryExtraction(enquiryId: string | undefined) {
  const queryClient = useQueryClient();
  const id = enquiryId?.trim() ?? "";

  return useMutation({
    mutationFn: (extractionId: string) => retryEnquiryExtraction(extractionId),
    onSuccess: async (result, extractionId) => {
      if (id) {
        queryClient.setQueryData<EnquiryExtraction[]>(
          enquiryExtractionsQueryKey(id),
          (current) =>
            current?.map((item) =>
              item.id === extractionId
                ? {
                    ...item,
                    status: result.status.trim().toLowerCase() || "pending",
                    failureReason: null,
                  }
                : item
            )
        );
        await queryClient.invalidateQueries({
          queryKey: enquiryExtractionsQueryKey(id),
        });
      }
      toast.message("Retrying extraction…");
    },
    onError: (error) => {
      toast.error("Could not retry extraction", {
        description: userFacingApiMessage(error),
      });
    },
  });
}
