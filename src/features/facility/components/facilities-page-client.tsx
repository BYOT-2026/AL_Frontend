"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { createFacility } from "@/features/facility/api/create-facility";
import { updateFacility } from "@/features/facility/api/update-facility";
import { FacilityDialog } from "@/features/facility/components/facility-dialog";
import { FacilitiesScreen } from "@/features/facility/components/facilities-screen";
import { useFacilitiesList } from "@/features/facility/hooks/use-facilities-list";
import {
  facilityToFormValues,
  toFacilityCreateRequest,
  toFacilityUpdateRequest,
} from "@/features/facility/model/facility-form-mappers";
import {
  facilitiesListOffset,
  facilitiesListUrlPatch,
  parseFacilitiesListUrl,
} from "@/features/facility/model/facilities-list-url";
import type { Facility } from "@/features/facility/model/facility.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 350;

export function FacilitiesPageClient() {
  const canManage = useRequirePermission("facilities.manage");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseFacilitiesListUrl(searchParams),
    [searchParams]
  );
  const offset = facilitiesListOffset(urlState.page, PAGE_SIZE);

  const [searchInput, setSearchInput] = React.useState(urlState.q);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editFacility, setEditFacility] = React.useState<Facility | null>(null);

  React.useEffect(() => {
    setSearchInput(urlState.q);
  }, [urlState.q]);

  const replaceListUrl = React.useCallback(
    (patch: { page?: number; q?: string }) => {
      const href =
        pathname +
        facilitiesListUrlPatch({
          page: patch.page ?? urlState.page,
          q: patch.q ?? urlState.q,
          kind: urlState.kind,
        });
      router.replace(href);
    },
    [pathname, router, urlState.kind, urlState.page, urlState.q]
  );

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      if (searchInput.trim() === urlState.q.trim()) return;
      replaceListUrl({ page: 1, q: searchInput.trim() });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [replaceListUrl, searchInput, urlState.q]);

  const listQuery = useFacilitiesList({
    limit: PAGE_SIZE,
    offset,
    q: urlState.q || undefined,
    kind: urlState.kind,
    enabled: canManage,
  });

  const invalidateList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("facilities", "list"),
    });
  }, [queryClient]);

  const openEdit = React.useCallback((facility: Facility) => {
    setEditFacility(facility);
    setEditOpen(true);
  }, []);

  if (!canManage) {
    return null;
  }

  return (
    <>
      <DashboardChrome
        title="Facilities"
        actions={
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            onClick={() => setCreateOpen(true)}
          >
            + New Facility
          </Button>
        }
      />
      <FacilitiesScreen
        facilities={listQuery.data?.items ?? []}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={listQuery.data?.total ?? 0}
        offset={listQuery.data?.offset ?? offset}
        limit={listQuery.data?.limit ?? PAGE_SIZE}
        onPageChange={(nextOffset) =>
          replaceListUrl({ page: Math.floor(nextOffset / PAGE_SIZE) + 1 })
        }
        onEditFacility={openEdit}
      />
      <FacilityDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmitForm={async (values) => {
          try {
            await createFacility(toFacilityCreateRequest(values));
            await invalidateList();
            toast.success("Facility created");
          } catch (error) {
            toast.error("Could not create facility", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      {editOpen && editFacility ? (
        <FacilityDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          mode="edit"
          defaultValues={facilityToFormValues(editFacility)}
          onSubmitForm={async (values) => {
            try {
              await updateFacility(
                editFacility.id,
                toFacilityUpdateRequest(values)
              );
              await invalidateList();
              toast.success("Facility updated");
            } catch (error) {
              toast.error("Could not update facility", {
                description: userFacingApiMessage(error),
              });
              throw error;
            }
          }}
        />
      ) : null}
    </>
  );
}