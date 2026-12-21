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
import { listFacilities } from "@/features/facility/api/list-facilities";
import {
  facilityToFormValues,
  toFacilityCreateRequest,
  toFacilityUpdateRequest,
} from "@/features/facility/model/facility-form-mappers";
import {
  facilitiesListUrlPatch,
  parseFacilitiesListUrl,
} from "@/features/facility/model/facilities-list-url";
import type { Facility } from "@/features/facility/model/facility.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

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
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editFacility, setEditFacility] = React.useState<Facility | null>(null);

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

  const onSearchCommit = React.useCallback(
    (q: string) => replaceListUrl({ page: 1, q }),
    [replaceListUrl]
  );

  const { searchInput, setSearchInput } = useDebouncedListSearchQuery({
    urlQ: urlState.q,
    onCommit: onSearchCommit,
  });

  const listQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("facilities", "list"),
    page: urlState.page,
    listQuery: {
      limit: PAGE_SIZE,
      q: urlState.q || undefined,
      kind: urlState.kind,
    },
    enabled: canManage,
    fetchPage: listFacilities,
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
        facilities={listQuery.presentation.items}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={listQuery.presentation.total}
        offset={listQuery.presentation.offset}
        limit={listQuery.presentation.limit}
        onPageChange={(nextOffset) =>
          replaceListUrl({ page: listQuery.pageFromNextOffset(nextOffset) })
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