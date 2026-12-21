"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { createItem } from "@/features/item/api/create-item";
import { ItemDialog } from "@/features/item/components/item-dialog";
import {
  ITEM_FORM_DEFAULTS,
  type ItemFormValues,
} from "@/features/item/model/item-form.schema";
import { toItemCreateRequest } from "@/features/item/model/item-form-mappers";
import { createTempItem } from "@/features/temp-item/api/create-temp-item";
import { updateTempItemById } from "@/features/temp-item/api/update-temp-item";
import { mockToItemFormValues } from "@/features/temp-item/model/mock-to-item-form";
import { MockDialog } from "@/features/temp-item/components/mock-dialog";
import { MocksScreen } from "@/features/temp-item/components/mocks-screen";
import { listTempItems } from "@/features/temp-item/api/list-temp-items";
import {
  TEMP_ITEM_FORM_DEFAULTS,
  type TempItemFormValues,
} from "@/features/temp-item/model/temp-item-form.schema";
import {
  tempItemToFormValues,
  toTempItemCreateRequest,
  toTempItemUpdateRequest,
} from "@/features/temp-item/model/temp-item-form-mappers";
import {
  parseTempItemsListUrl,
  tempItemsListApiConverted,
  tempItemsListUrlPatch,
  type TempItemsListViewFilter,
} from "@/features/temp-item/model/temp-items-list-url";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { persistCatalogSkuFormImage } from "@/lib/masters/persist-catalog-sku-form";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";
import { isActiveLeadOrMock } from "@/lib/masters/master-record-status";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

export function MocksPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseTempItemsListUrl(searchParams),
    [searchParams]
  );
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editMock, setEditMock] = React.useState<TempItem | null>(null);
  const [mockDialogMode, setMockDialogMode] = React.useState<"edit" | "view">(
    "edit"
  );
  const [convertItemOpen, setConvertItemOpen] = React.useState(false);
  const [convertSourceMock, setConvertSourceMock] = React.useState<TempItem | null>(
    null
  );

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + tempItemsListUrlPatch(next));
    },
    [pathname, router, urlState]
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
    queryKey: createQueryKey("temp-items", "list"),
    page: urlState.page,
    listQuery: {
      limit: PAGE_SIZE,
      converted: tempItemsListApiConverted(urlState.statusView),
      q: urlState.q || undefined,
    },
    enabled: queriesEnabled,
    fetchPage: listTempItems,
  });

  const invalidateList = React.useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: createQueryKey("temp-items", "list"),
      }),
      queryClient.invalidateQueries({ queryKey: createQueryKey("settings") }),
    ]);
  }, [queryClient]);

  const invalidateItemsList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("items", "list"),
    });
  }, [queryClient]);

  const openMockDialog = React.useCallback(
    (mock: TempItem, dialogMode: "edit" | "view") => {
      setEditMock(mock);
      setMockDialogMode(dialogMode);
      setEditOpen(true);
    },
    []
  );

  const editMockFormDefaults = React.useMemo((): TempItemFormValues => {
    if (!editMock) return TEMP_ITEM_FORM_DEFAULTS;
    return tempItemToFormValues(editMock);
  }, [editMock]);

  return (
    <>
      <DashboardChrome
        title="Mocks"
        actions={
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            onClick={() => setCreateOpen(true)}
          >
            + New Mock
          </Button>
        }
      />
      <MocksScreen
        mocks={listQuery.presentation.items}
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
        onEditMock={(mock) => openMockDialog(mock, "edit")}
        onViewMock={(mock) => openMockDialog(mock, "view")}
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: TempItemsListViewFilter) =>
          replaceListUrl({ statusView, page: 1 })
        }
      />
      <MockDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmitForm={async (values) => {
          try {
            const created = await createTempItem(toTempItemCreateRequest(values));
            await persistCatalogSkuFormImage(
              { kind: "temp", id: created.id },
              values
            );
            await invalidateList();
            toast.success("Mock created");
          } catch (error) {
            toast.error("Could not create mock", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      {editOpen && editMock ? (
        <MockDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          mode={mockDialogMode}
          sourceStatus={editMock.status}
          defaultValues={editMockFormDefaults}
          onConvertToItem={
            isActiveLeadOrMock(editMock.status)
              ? () => {
                  setConvertSourceMock(editMock);
                  setConvertItemOpen(true);
                  setEditOpen(false);
                }
              : undefined
          }
          onSubmitForm={async (values) => {
            if (mockDialogMode === "view") return;
            try {
              await updateTempItemById(
                editMock.id,
                toTempItemUpdateRequest(values)
              );
              await persistCatalogSkuFormImage(
                { kind: "temp", id: editMock.id },
                values
              );
              await invalidateList();
              toast.success("Mock updated");
            } catch (error) {
              toast.error("Could not update mock", {
                description: userFacingApiMessage(error),
              });
              throw error;
            }
          }}
        />
      ) : null}
      <ItemDialog
        open={convertItemOpen}
        onOpenChange={(open) => {
          setConvertItemOpen(open);
          if (!open) setConvertSourceMock(null);
        }}
        mode="create"
        createTitle="Create item from mock"
        submitCreateLabel="Create item"
        defaultValues={
          convertSourceMock
            ? mockToItemFormValues(convertSourceMock)
            : ITEM_FORM_DEFAULTS
        }
        onSubmitForm={async (values: ItemFormValues) => {
          if (!convertSourceMock) return;
          try {
            const created = await createItem(toItemCreateRequest(values));
            await persistCatalogSkuFormImage(
              { kind: "item", id: created.id },
              values
            );
            await Promise.all([invalidateList(), invalidateItemsList()]);
            toast.success("Item created");
            setConvertSourceMock(null);
          } catch (error) {
            toast.error("Could not create item", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
    </>
  );
}