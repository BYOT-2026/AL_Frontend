"use client";

import { useQuery } from "@tanstack/react-query";

import { getGrnById } from "@/features/grn/api/get-grn";
import { createQueryKey } from "@/lib/query/query-keys";

type UseGrnOptions = {
  grnId: string;
  enabled?: boolean;
};

export function useGrn({ grnId, enabled = true }: UseGrnOptions) {
  return useQuery({
    queryKey: createQueryKey("grns", "detail", grnId),
    enabled: enabled && grnId.length > 0,
    queryFn: () => getGrnById(grnId),
    staleTime: 60_000,
  });
}