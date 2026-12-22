"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { listPurchaseListItems } from "@/features/purchase-list/api/list-purchase-list-items";
import {
  createPurchaseListManualRow,
  deletePurchaseListManualRow,
  patchPurchaseListItem,
  submitPurchaseList,
} from "@/features/purchase-list/api/mutate-purchase-list";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";
import {
  applyPurchaseListDraftOverlay,
  mergePurchaseListDraftPatch,
  purchaseListDraftHasPendingChanges,
  purchaseListDraftPatchForApi,
  type PurchaseListDraftFieldPatch,
} from "@/features/purchase-list/model/purchase-list-draft-patch";
import { useStockWriteItemsCatalog } from "@/features/item/hooks/use-stock-write-items-catalog";
import { purchaseListItemComboboxGroups } from "@/features/purchase-list/lib/purchase-list-item-combobox";
import { PurchaseListScreen } from "@/features/purchase-list/components/purchase-list-screen";
import { enrichPurchaseListItemsFromCatalog } from "@/features/purchase-list/model/purchase-list-item-catalog-enrich";
import { purchaseListItemMatchesSearch } from "@/features/purchase-list/model/purchase-list-search";
import {
  parsePurchaseListUrl,
  purchaseListUrlPatch,
} from "@/features/purchase-list/model/purchase-list-url";
import { useDebouncedListSearchQuery } from "@/lib/hooks/use-debounced-list-search-query";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

export function PurchaseListPageClient() {
  const ready = useRequirePermission("purchase_list.manage");
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [submitting, setSubmitting] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [addingManualRow, setAddingManualRow] = React.useState(false);
  const [pendingDraftById, setPendingDraftById] = React.useState<
    Map<string, PurchaseListDraftFieldPatch>
  >(() => new Map());

  const itemCatalog = useStockWriteItemsCatalog(ready);
  const itemComboboxGroups = React.useMemo(
    () => purchaseListItemComboboxGroups(itemCatalog.items),
    [itemCatalog.items]
  );

  const itemCatalogById = React.useMemo(() => {
    const map = new Map<
      string,
      { skuName: string; skuCode: string | null; uom: string | null }
    >();
    for (const item of itemCatalog.items) {
      map.set(item.id, {
        skuName: item.skuName,
        skuCode: item.skuCode?.trim() ? item.skuCode : null,
        uom: item.uom?.trim() ? item.uom : null,
      });
    }
    return map;
  }, [itemCatalog.items]);

  const urlState = React.useMemo(
    () => parsePurchaseListUrl(searchParams),
    [searchParams]
  );

  const replaceUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + purchaseListUrlPatch(next), { scroll: false });
    },
    [pathname, router, urlState]
  );

  const onSearchCommit = React.useCallback(
    (q: string) => replaceUrl({ q }),
    [replaceUrl]
  );

  const { searchInput, setSearchInput } = useDebouncedListSearchQuery({
    urlQ: urlState.q,
    onCommit: onSearchCommit,
  });

  const draftQuery = useQuery({
    queryKey: createQueryKey("purchase-list", "draft"),
    enabled: ready,
    queryFn: () => listPurchaseListItems({ state: "Draft" }),
  });

  const submittedQuery = useQuery({
    queryKey: createQueryKey("purchase-list", "submitted"),
    enabled: ready,
    queryFn: () => listPurchaseListItems({ state: "Submitted" }),
  });

  const serverDraftItems = draftQuery.data ?? [];
  const filterQ = urlState.q.trim();

  const isDraftDirty = React.useMemo(
    () =>
      purchaseListDraftHasPendingChanges(serverDraftItems, pendingDraftById),
    [pendingDraftById, serverDraftItems]
  );

  const draftItems = React.useMemo(() => {
    const enriched = enrichPurchaseListItemsFromCatalog(
      serverDraftItems,
      itemCatalogById
    );
    const overlaid = applyPurchaseListDraftOverlay(enriched, pendingDraftById);
    const withCatalog = enrichPurchaseListItemsFromCatalog(
      overlaid,
      itemCatalogById
    );
    return filterQ
      ? withCatalog.filter((row) => purchaseListItemMatchesSearch(row, filterQ))
      : withCatalog;
  }, [filterQ, itemCatalogById, pendingDraftById, serverDraftItems]);

  const submittedItems = React.useMemo(() => {
    const enriched = enrichPurchaseListItemsFromCatalog(
      submittedQuery.data ?? [],
      itemCatalogById
    );
    return filterQ
      ? enriched.filter((row) => purchaseListItemMatchesSearch(row, filterQ))
      : enriched;
  }, [filterQ, itemCatalogById, submittedQuery.data]);

  const isLoading = draftQuery.isLoading || submittedQuery.isLoading;
  const isError = draftQuery.isError || submittedQuery.isError;
  const error = draftQuery.error ?? submittedQuery.error;

  const draftQueryKey = createQueryKey("purchase-list", "draft");

  const applyDraftList = React.useCallback(
    (items: PurchaseListItem[]) => {
      queryClient.setQueryData(draftQueryKey, items);
    },
    [draftQueryKey, queryClient]
  );

  const refresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("purchase-list"),
    });
  };

  const handleDraftFieldChange = React.useCallback(
    (id: string, patch: PurchaseListDraftFieldPatch) => {
      setPendingDraftById((current) => {
        const next = new Map(current);
        const merged = mergePurchaseListDraftPatch(next.get(id), patch);
        const row = serverDraftItems.find((entry) => entry.id === id);
        if (row && !purchaseListDraftPatchForApi(row, merged)) {
          next.delete(id);
        } else {
          next.set(id, merged);
        }
        return next;
      });
    },
    [serverDraftItems]
  );

  const handleSaveDraft = React.useCallback(async () => {
    if (!isDraftDirty) return;
    setSaving(true);
    try {
      let items = serverDraftItems;
      for (const [id, patch] of pendingDraftById) {
        const row = items.find((entry) => entry.id === id);
        if (!row) continue;
        const wire = purchaseListDraftPatchForApi(row, patch);
        if (!wire) continue;
        items = await patchPurchaseListItem(id, wire);
      }
      applyDraftList(items);
      setPendingDraftById(new Map());
      await refresh();
      toast.success("Purchase list saved");
    } catch (saveError: unknown) {
      toast.error("Could not save purchase list", {
        description: userFacingApiMessage(saveError),
      });
    } finally {
      setSaving(false);
    }
  }, [
    applyDraftList,
    isDraftDirty,
    pendingDraftById,
    serverDraftItems,
  ]);

  const handleAddManualRow = React.useCallback(() => {
    setAddingManualRow(true);
    void createPurchaseListManualRow()
      .then((items) => {
        applyDraftList(items);
        return refresh();
      })
      .catch((createError: unknown) => {
        toast.error("Could not add purchase list row", {
          description: userFacingApiMessage(createError),
        });
      })
      .finally(() => setAddingManualRow(false));
  }, [applyDraftList]);

  const handleRemoveManualRow = React.useCallback(
    (id: string) => {
      void deletePurchaseListManualRow(id)
        .then((items) => {
          applyDraftList(items);
          setPendingDraftById((current) => {
            if (!current.has(id)) return current;
            const next = new Map(current);
            next.delete(id);
            return next;
          });
          setSelectedIds((current) => current.filter((value) => value !== id));
          return refresh();
        })
        .catch((deleteError: unknown) => {
          toast.error("Could not remove purchase list row", {
            description: userFacingApiMessage(deleteError),
          });
        });
    },
    [applyDraftList]
  );

  const handleSubmitSelected = React.useCallback(() => {
    if (isDraftDirty) {
      toast.error("Save your purchase list changes before submitting.");
      return;
    }
    setSubmitting(true);
    void submitPurchaseList({
      itemIds: selectedIds,
      idempotencyKey: crypto.randomUUID(),
    })
      .then(async (result) => {
        toast.success(`Submitted batch ${result.batchNo}`);
        setSelectedIds([]);
        replaceUrl({ tab: "submitted" });
        await refresh();
      })
      .catch((submitError: unknown) => {
        toast.error("Could not submit purchase list", {
          description: userFacingApiMessage(submitError),
        });
      })
      .finally(() => setSubmitting(false));
  }, [isDraftDirty, replaceUrl, selectedIds]);

  const headerTitle = React.useMemo(() => {
    if (urlState.tab !== "editable") {
      return "Purchase List";
    }
    return (
      <span className="inline-flex max-w-full flex-wrap items-center gap-2">
        Purchase List
        <DocumentHeaderStatusBadges>
          {isDraftDirty ? (
            <StatusBadge status="Not saved" tone="warning" compact />
          ) : (
            <StatusBadge status="Saved" tone="success" compact />
          )}
        </DocumentHeaderStatusBadges>
      </span>
    );
  }, [isDraftDirty, urlState.tab]);

  const headerActions = React.useMemo(
    () =>
      urlState.tab === "editable" ? (
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving || !isDraftDirty}
            onClick={() => void handleSaveDraft()}
          >
            Save
          </Button>
          <Button
            type="button"
            variant="saveSubmit"
            size="sm"
            disabled={
              submitting || saving || selectedIds.length === 0 || isDraftDirty
            }
            onClick={handleSubmitSelected}
          >
            Submit to PO Queue
          </Button>
        </div>
      ) : null,
    [
      handleSaveDraft,
      handleSubmitSelected,
      isDraftDirty,
      saving,
      selectedIds.length,
      submitting,
      urlState.tab,
    ]
  );

  if (!ready) {
    return null;
  }

  return (
    <>
      <DashboardChrome title={headerTitle} actions={headerActions} />
      <PurchaseListScreen
        tab={urlState.tab}
        onTabChange={(tab) => {
          if (tab === "submitted" && isDraftDirty) {
            toast.error("Save your purchase list changes before leaving this tab.");
            return;
          }
          replaceUrl({ tab });
        }}
        draftItems={draftItems}
        submittedItems={submittedItems}
        searchQuery={searchInput}
        onSearchQueryChange={setSearchInput}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error ? userFacingApiMessage(error) : undefined}
        onRetry={() => {
          void draftQuery.refetch();
          void submittedQuery.refetch();
        }}
        selectedIds={selectedIds}
        onToggleSelected={(id, selected) => {
          setSelectedIds((current) =>
            selected
              ? [...current.filter((value) => value !== id), id]
              : current.filter((value) => value !== id)
          );
        }}
        onSelectAllDraft={(selected) => {
          setSelectedIds(selected ? draftItems.map((row) => row.id) : []);
        }}
        onPatchDraft={handleDraftFieldChange}
        onAddManualRow={handleAddManualRow}
        onRemoveManualRow={handleRemoveManualRow}
        itemComboboxGroups={itemComboboxGroups}
        addManualRowPending={addingManualRow}
        manualRequiredByFallback={user?.name ?? null}
      />
    </>
  );
}