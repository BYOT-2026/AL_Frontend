"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { createItem } from "@/features/item/api/create-item";
import { updateItemById } from "@/features/item/api/update-item";
import { ItemDialog } from "@/features/item/components/item-dialog";
import { ItemPriceListDrawer } from "@/features/item/components/item-price-list-drawer";
import { ItemsScreen } from "@/features/item/components/items-screen";
import { listItems } from "@/features/item/api/list-items";
import {
  itemToFormValues,
  toItemCreateRequest,
  toItemUpdateRequest,
} from "@/features/item/model/item-form-mappers";
import {
  itemsListApiStatus,
  itemsListUrlPatch,
  parseItemsListUrl,
  type ItemsListViewFilter,
} from "@/features/item/model/items-list-url";
import {
  ITEM_FORM_DEFAULTS,
  type ItemFormValues,
} from "@/features/item/model/item-form.schema";
import type { Item } from "@/features/item/model/item.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { persistCatalogSkuFormImage } from "@/lib/masters/persist-catalog-sku-form";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

export function ItemsPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseItemsListUrl(searchParams),
    [searchParams]
  );
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editItem, setEditItem] = React.useState<Item | null>(null);
  const [priceListOpen, setPriceListOpen] = React.useState(false);

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + itemsListUrlPatch(next));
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
    queryKey: createQueryKey("items", "list"),
    page: urlState.page,
    listQuery: {
      limit: PAGE_SIZE,
      status: itemsListApiStatus(urlState.statusView),
      q: urlState.q || undefined,
    },
    enabled: queriesEnabled,
    fetchPage: listItems,
  });

  const invalidateList = React.useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: createQueryKey("items", "list"),
      }),
      queryClient.invalidateQueries({ queryKey: createQueryKey("settings") }),
    ]);
  }, [queryClient]);

  const openEdit = React.useCallback((item: Item) => {
    setEditItem(item);
    setEditOpen(true);
  }, []);

  const editItemFormDefaults = React.useMemo((): ItemFormValues => {
    if (!editItem) return ITEM_FORM_DEFAULTS;
    return itemToFormValues(editItem);
  }, [editItem]);

  return (
    <>
      <DashboardChrome
        title="Items"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setPriceListOpen(true)}
            >
              Price list
            </Button>
            <Button
              type="button"
              size="sm"
              variant="saveSubmit"
              onClick={() => setCreateOpen(true)}
            >
              + New Item
            </Button>
          </div>
        }
      />
      <ItemPriceListDrawer open={priceListOpen} onOpenChange={setPriceListOpen} />
      <ItemsScreen
        items={listQuery.presentation.items}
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
        onEditItem={openEdit}
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: ItemsListViewFilter) =>
          replaceListUrl({ statusView, page: 1 })
        }
      />
      <ItemDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmitForm={async (values) => {
          try {
            const created = await createItem(toItemCreateRequest(values));
            await persistCatalogSkuFormImage(
              { kind: "item", id: created.id },
              values
            );
            await invalidateList();
            toast.success("Item created");
          } catch (error) {
            toast.error("Could not create item", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      {editOpen && editItem ? (
        <ItemDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          mode="edit"
          defaultValues={editItemFormDefaults}
          onSubmitForm={async (values) => {
            try {
              await updateItemById(editItem.id, toItemUpdateRequest(values));
              await persistCatalogSkuFormImage(
                { kind: "item", id: editItem.id },
                values
              );
              await invalidateList();
              toast.success("Item updated");
            } catch (error) {
              toast.error("Could not update item", {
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