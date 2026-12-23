"use client";

import * as React from "react";
import { useFacilityBreakdownDirectory } from "@/features/facility";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { DocumentQuickLinksEdgePill } from "@/components/shared/document-quick-links-edge-pill";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { DocumentActivityTimelineTab } from "@/features/activity/components/document-activity-timeline-tab";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { createCustomer } from "@/features/customer/api/create-customer";
import { updateCustomerById } from "@/features/customer/api/update-customer";
import { CustomerDialog } from "@/features/customer/components/customer-dialog";
import { useCustomersList } from "@/features/customer/hooks/use-customers-list";
import type { Customer } from "@/features/customer/model/customer.types";
import {
  CUSTOMER_FORM_DEFAULTS,
  type CustomerFormValues,
} from "@/features/customer/model/customer-form.schema";
import {
  customerToFormValues,
  toCustomerCreateRequest,
  toCustomerUpdateRequest,
} from "@/features/customer/model/customer-form-mappers";
import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import { defaultSalesExecutiveIdForAuthUser } from "@/features/enquiry/model/enquiry-form.schema";
import { createLead } from "@/features/lead/api/create-lead";
import { updateLeadById } from "@/features/lead/api/update-lead";
import { LeadDialog } from "@/features/lead/components/lead-dialog";
import { useLeadsList } from "@/features/lead/hooks/use-leads-list";
import {
  leadToFormValues,
  toLeadCreateRequest,
  toLeadUpdateRequest,
} from "@/features/lead/model/lead-form-mappers";
import type { Lead } from "@/features/lead/model/lead.types";
import { leadToCustomerFormValues } from "@/features/lead/model/lead-to-customer-form";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { DOCUMENT_REVIEW_FIELDSET_CLASS } from "@/lib/document-review-styles";
import { useUnsavedChangesGuard } from "@/features/dashboard/providers/unsaved-changes-provider";
import { listAllInventoryForQuotationHints } from "@/features/quotation/api/list-all-inventory-for-hints";
import { listAllItems } from "@/features/item/api/list-all-items";
import { createQuotation } from "@/features/quotation/api/create-quotation";
import { QuotationCreditAdvanceDialog } from "@/features/quotation/components/quotation-credit-advance-dialog";
import { QuotationExportDownloadDialog } from "@/features/quotation/components/quotation-export-download-dialog";
import {
  downloadQuotationExportDocument,
  type QuotationExportFormat,
} from "@/features/quotation/export/download-quotation-export-document";
import { listQuotationItemSplits } from "@/features/quotation/api/list-quotation-item-splits";
import { getQuotationById } from "@/features/quotation/api/get-quotation";
import { saveQuotationDraftById } from "@/features/quotation/api/save-quotation-draft";
import { submitQuotationById } from "@/features/quotation/api/submit-quotation";
import { markQuotationCancelledById } from "@/features/quotation/api/mark-quotation-cancelled";
import { QuotationCancelDialog } from "@/features/quotation/components/quotation-cancel-dialog";
import {
  invalidateQuotationListAndDetail,
  quotationDetailQueryKey,
} from "@/features/quotation/lib/quotation-query-cache";
import { QuotationDetailsTab } from "@/features/quotation/components/quotation-details-tab";
import {
  QuotationItemsEditor,
  QuotationQuotationTabToggles,
} from "@/features/quotation/components/quotation-items-editor";
import { useEnquiry } from "@/features/enquiry/hooks/use-enquiry";
import { useReferenceQuickLinks } from "@/features/sales-cycle/hooks/use-reference-quick-links";
import {
  SalesOrderLedgersTab,
  type SalesOrderRecordAction,
} from "@/features/sales-order";
import { useQuotation } from "@/features/quotation/hooks/use-quotation";
import { useUsersList } from "@/features/users/hooks/use-users-list";
import {
  catalogItemKeyFromQuotationLineItem,
  mergeQuotationLineItemsIntoComboboxGroups,
  quotationItemComboboxGroups,
  resolveQuotationCatalogItemDescription,
  resolveQuotationCatalogItemImageUrl,
  resolveQuotationCatalogItemLabel,
  resolveQuotationCatalogItemUom,
} from "@/features/quotation/lib/quotation-item-combobox";
import {
  quotationFormToCreateRequest,
  quotationFormToPatchRequest,
} from "@/features/quotation/model/quotation-form-mappers";
import { resolveQuotationPartyDisplayName } from "@/features/quotation/model/quotation-party-display";
import {
  QUOTATION_SPLIT_OVER_ALLOCATED_MESSAGE,
  quotationSaveFormSchema,
  quotationSaveValidationToastMessage,
} from "@/features/quotation/model/quotation-form.schema";
import { QuotationStatusBadge } from "@/features/quotation/components/quotation-status-badge";
import {
  formatQuotationNumberForDisplay,
  formatQuotationStatus,
  isQuotationDraftStatus,
  isQuotationSubmittedStatus,
} from "@/features/quotation/model/format-quotation-status";
import {
  buildQuotationCatalogHints,
  quotationLineAmountForDisplay,
  quotationResolvedGstRateForCatalogKey,
} from "@/features/quotation/model/quotation-catalog-hints";
import {
  buildQuotationExportDocument,
  type QuotationExportContentOptions,
} from "@/features/quotation/model/quotation-export-document";
import { loadCompanyDetailSettingsByType } from "@/features/settings/api/save-company-details-settings";
import { companyDetailsForQuotationExport } from "@/lib/settings/company-details-setting";
import { resolveQuotationExportParty } from "@/features/quotation/model/quotation-export-party";
import {
  quotationGstRateGapUserMessage,
  quotationLineGstBreakdownForDisplay,
  quotationUiRowIdsMissingGstRate,
} from "@/features/quotation/model/quotation-gst-breakdown-display";
import {
  readQuotationGstBreakdownPreference,
  writeQuotationGstBreakdownPreference,
} from "@/features/quotation/model/quotation-gst-breakdown-preference";
import {
  validateQuotationDownload,
  validateQuotationSubmit,
} from "@/features/quotation/model/quotation-submit-export-gates";
import {
  quotationFormUsesMockCatalogKeys,
  quotationPartyNeedsLeadConversion,
  quotationSubmitMasterDataMessage,
  quotationUiMockHighlightTargets,
} from "@/features/quotation/model/quotation-submit-master-data";
import {
  isQuotationLinkedToEnquiry,
  quotationDetailToHeaderValues,
  quotationHeaderAfterDraftPatchSave,
} from "@/features/quotation/model/quotation-header-mappers";
import { quotationPartyOptionsWithSelectionContext } from "@/features/quotation/model/quotation-party-options";
import {
  QUOTATION_HEADER_DEFAULTS,
  parseEnquiryPartyValue,
  quotationHeaderFormSchema,
  type QuotationHeaderFormValues,
} from "@/features/quotation/model/quotation-header.schema";
import {
  parseQuotationDetailActivityId,
  parseQuotationDetailTab,
  QUOTATION_DETAIL_ACTIVITY_ID_PARAM,
  quotationDetailTabQuery,
  type QuotationDetailTab,
} from "@/features/quotation/model/quotation-detail-tab";
import {
  catalogItemKeysEqual,
  parseCatalogItemKey,
  toCatalogItemKey,
} from "@/features/quotation/model/catalog-item-key";
import {
  applyQuotationCatalogKeyToUiRow,
  createEmptyQuotationUiRow,
  quotationDetailToUiRows,
  quotationRowsAfterTempMockConvertedToItem,
  quotationUiRowsAfterSplitDisabled,
  quotationUiRowIsServiceCatalogLine,
  quotationUiRowsToFormValues,
  quotationUiRowsWithDraftRemarks,
  type QuotationUiRow,
} from "@/features/quotation/model/quotation-ui-rows";
import { createItem } from "@/features/item/api/create-item";
import { ItemDialog } from "@/features/item/components/item-dialog";
import { updateItemById } from "@/features/item/api/update-item";
import {
  ITEM_FORM_DEFAULTS,
  type ItemFormValues,
} from "@/features/item/model/item-form.schema";
import {
  itemToFormValues,
  toItemCreateRequest,
  toItemUpdateRequest,
} from "@/features/item/model/item-form-mappers";
import { mockToItemFormValues } from "@/features/temp-item/model/mock-to-item-form";
import type { Item } from "@/features/item/model/item.types";
import { createTempItem } from "@/features/temp-item/api/create-temp-item";
import { updateTempItemById } from "@/features/temp-item/api/update-temp-item";
import { MockDialog } from "@/features/temp-item/components/mock-dialog";
import {
  TEMP_ITEM_FORM_DEFAULTS,
  type TempItemFormValues,
} from "@/features/temp-item/model/temp-item-form.schema";
import {
  tempItemToFormValues,
  toTempItemCreateRequest,
  toTempItemUpdateRequest,
} from "@/features/temp-item/model/temp-item-form-mappers";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { useTempItemsList } from "@/features/temp-item/hooks/use-temp-items-list";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { persistCatalogSkuFormImage } from "@/lib/masters/persist-catalog-sku-form";

import {
  SELLING_QUOTATIONS_ROUTE,
  sellingQuotationDetailRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  isActiveLeadOrMock,
  parseMasterActiveDisabledStatus,
} from "@/lib/masters/master-record-status";
import { cn } from "@/lib/utils";

export type CreateQuotationPageClientProps = {
  quotationId?: string;
};

export function CreateQuotationPageClient({
  quotationId: quotationIdFromRoute,
}: CreateQuotationPageClientProps = {}) {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const queryClient = useQueryClient();
  const { user: authUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const enquiryIdParam = searchParams.get("enquiry_id");
  const activeTab = parseQuotationDetailTab(searchParams.get("tab"));
  const facilityDirectory = useFacilityBreakdownDirectory(
    queriesEnabled && activeTab === "quotation"
  );
  const activityFocusId = parseQuotationDetailActivityId(
    searchParams.get(QUOTATION_DETAIL_ACTIVITY_ID_PARAM)
  );

  const quotationQuery = useQuotation({
    quotationId: quotationIdFromRoute ?? "",
    enabled: queriesEnabled && Boolean(quotationIdFromRoute),
  });

  const [quotationId, setQuotationId] = React.useState<string | null>(
    quotationIdFromRoute ?? null
  );
  const [rows, setRows] = React.useState<QuotationUiRow[]>([
    createEmptyQuotationUiRow(),
  ]);
  const [enableSplit, setEnableSplit] = React.useState(false);
  const [enableGstBreakdown, setEnableGstBreakdown] = React.useState(false);
  const [terms, setTerms] = React.useState("");
  const [isDirty, setIsDirty] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isExportingQuotation, setIsExportingQuotation] = React.useState(false);
  const [exportDownloadDialogOpen, setExportDownloadDialogOpen] =
    React.useState(false);
  const [submitConfirmOpen, setSubmitConfirmOpen] = React.useState(false);
  const [pendingExportFormat, setPendingExportFormat] =
    React.useState<QuotationExportFormat>("pdf");
  const [highlightSubmitMasterData, setHighlightSubmitMasterData] =
    React.useState(false);
  const retainSubmitMasterDataHighlightOnTabChangeRef = React.useRef(false);
  const [hydratedFromServer, setHydratedFromServer] = React.useState(false);
  const [header, setHeader] = React.useState<QuotationHeaderFormValues>(
    QUOTATION_HEADER_DEFAULTS
  );
  const [headerFieldErrors, setHeaderFieldErrors] = React.useState<{
    partyValue?: string;
    mobile?: string;
    salesExecutiveId?: string;
    backupExecutiveIds?: string;
    referredBy?: string;
  }>({});
  const [splitAllocationErrorByRowId, setSplitAllocationErrorByRowId] =
    React.useState<Record<string, string>>({});
  const [mockCreateOpen, setMockCreateOpen] = React.useState(false);
  const [mockCreateRowId, setMockCreateRowId] = React.useState<string | null>(
    null
  );
  const [editCatalogItem, setEditCatalogItem] = React.useState<Item | null>(
    null
  );
  const [editLineMock, setEditLineMock] = React.useState<TempItem | null>(null);
  const [convertMockToItemOpen, setConvertMockToItemOpen] =
    React.useState(false);
  const [convertSourceLineMock, setConvertSourceLineMock] =
    React.useState<TempItem | null>(null);
  const [recordAction, setRecordAction] =
    React.useState<SalesOrderRecordAction | null>(null);
  const [cancelQuotationDialogOpen, setCancelQuotationDialogOpen] =
    React.useState(false);
  const [isCancellingQuotation, setIsCancellingQuotation] =
    React.useState(false);
  const [createLeadOpen, setCreateLeadOpen] = React.useState(false);
  const [editCustomer, setEditCustomer] = React.useState<Customer | null>(null);
  const [editLead, setEditLead] = React.useState<Lead | null>(null);
  const [convertCustomerOpen, setConvertCustomerOpen] = React.useState(false);
  const [convertSourceLead, setConvertSourceLead] = React.useState<Lead | null>(
    null
  );

  const detail =
    quotationIdFromRoute && quotationQuery.data?.id === quotationIdFromRoute
      ? quotationQuery.data
      : undefined;
  const fromEnquiry = isQuotationLinkedToEnquiry(detail);
  const linkedEnquiryId =
    detail?.enquiryId?.trim() || enquiryIdParam?.trim() || "";
  const enquiryQuery = useEnquiry(
    linkedEnquiryId,
    queriesEnabled && linkedEnquiryId.length > 0
  );

  const customersQuery = useCustomersList({
    limit: 100,
    offset: 0,
    status: "active",
    enabled: queriesEnabled,
  });

  const leadsQuery = useLeadsList({
    limit: 100,
    offset: 0,
    converted: false,
    enabled: queriesEnabled,
  });

  const usersQuery = useUsersList({
    enabled: queriesEnabled,
    limit: 100,
    offset: 0,
    status: "active",
  });

  const salesExecutiveNameById = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const user of usersQuery.data?.users ?? []) {
      const name = [user.firstName, user.lastName]
        .filter(Boolean)
        .join(" ")
        .trim();
      map.set(user.id, name || user.username);
    }
    return map;
  }, [usersQuery.data?.users]);

  const partyOptions = React.useMemo((): EnquiryPartyOption[] => {
    const customerRows = customersQuery.data?.items ?? [];
    const leadRows = leadsQuery.data?.items ?? [];
    const customers = customerRows
      .filter((row) => parseMasterActiveDisabledStatus(row.status) === "active")
      .map((row) => ({
        value: `customer:${row.id}`,
        label: row.name,
        mobile: row.phone,
        typeLabel: "Customer" as const,
      }));
    const leads = leadRows
      .filter((row) => isActiveLeadOrMock(row.status))
      .map((row) => ({
        value: `lead:${row.id}`,
        label: row.name,
        mobile: row.phone,
        typeLabel: "Lead" as const,
      }));
    return quotationPartyOptionsWithSelectionContext({
      activeOptions: [...customers, ...leads],
      header,
      detail,
      customers: customerRows,
      leads: leadRows,
    });
  }, [customersQuery.data?.items, detail, header, leadsQuery.data?.items]);

  const executiveOptions = React.useMemo(
    () =>
      (usersQuery.data?.users ?? []).map((user) => ({
        value: user.id,
        label:
          [user.firstName, user.lastName].filter(Boolean).join(" ") ||
          user.username,
      })),
    [usersQuery.data?.users]
  );

  const itemsQuery = useQuery({
    queryKey: createQueryKey("items", "quotation-catalog"),
    enabled: queriesEnabled,
    queryFn: () => listAllItems({ status: "active" }),
    staleTime: 60_000,
  });

  const inventoryHintsQuery = useQuery({
    queryKey: createQueryKey("inventory", "quotation-catalog-hints"),
    enabled: queriesEnabled,
    queryFn: () => listAllInventoryForQuotationHints(),
    staleTime: 60_000,
  });

  const tempItemsQuery = useTempItemsList({ enabled: queriesEnabled });
  const itemGroups = React.useMemo(() => {
    const base = quotationItemComboboxGroups(
      itemsQuery.data ?? [],
      tempItemsQuery.data?.items ?? []
    );
    const detailItems = quotationQuery.data?.items;
    if (!detailItems?.length) return base;
    return mergeQuotationLineItemsIntoComboboxGroups(base, detailItems);
  }, [itemsQuery.data, quotationQuery.data?.items, tempItemsQuery.data?.items]);

  const loadQuotationLineMaps = React.useCallback(
    async (items: { id: string }[]) => {
      const splitsByItemId = new Map<
        string,
        Awaited<ReturnType<typeof listQuotationItemSplits>>
      >();
      await Promise.all(
        items.map(async (item) => {
          if (!item.id) return;
          const splits = await listQuotationItemSplits(item.id).catch(() => []);
          splitsByItemId.set(item.id, splits);
        })
      );
      return { splitsByItemId };
    },
    []
  );

  const catalogHints = React.useMemo(
    () =>
      buildQuotationCatalogHints(
        itemsQuery.data ?? [],
        inventoryHintsQuery.data ?? []
      ),
    [itemsQuery.data, inventoryHintsQuery.data]
  );

  const catalogTempItems = tempItemsQuery.data?.items ?? [];

  const promptQuotationGstRateGapsIfNeeded = React.useCallback(() => {
    if (!enableGstBreakdown) return false;
    const missing = quotationUiRowIdsMissingGstRate(
      rows,
      catalogHints,
      catalogTempItems
    );
    if (missing.length === 0) return false;
    toast.error("Missing GST rate", {
      description: quotationGstRateGapUserMessage(missing.length),
    });
    return true;
  }, [catalogHints, catalogTempItems, enableGstBreakdown, rows]);

  const catalogLoading =
    (itemsQuery.isLoading && itemsQuery.data === undefined) ||
    (tempItemsQuery.isLoading && tempItemsQuery.data === undefined);

  const { confirmNavigation } = useUnsavedChangesGuard(isDirty);

  const resetNewQuotationFormState = React.useCallback(() => {
    setQuotationId(null);
    setRows([createEmptyQuotationUiRow()]);
    setEnableSplit(false);
    setEnableGstBreakdown(false);
    setTerms("");
    setHeader(QUOTATION_HEADER_DEFAULTS);
    setIsDirty(false);
    setHydratedFromServer(false);
    setHeaderFieldErrors({});
    setHighlightSubmitMasterData(false);
  }, []);

  React.useEffect(() => {
    if (!quotationIdFromRoute) {
      resetNewQuotationFormState();
      return;
    }
    setQuotationId(quotationIdFromRoute);
    setHydratedFromServer(false);
    setHighlightSubmitMasterData(false);
  }, [quotationIdFromRoute, resetNewQuotationFormState]);

  React.useEffect(() => {
    if (!quotationIdFromRoute) return;
    if (
      !quotationQuery.data ||
      quotationQuery.data.id !== quotationIdFromRoute
    ) {
      return;
    }
    if (hydratedFromServer) return;

    void (async () => {
      const detail = quotationQuery.data;
      const { splitsByItemId } = await loadQuotationLineMaps(detail.items);
      const hydrated = quotationDetailToUiRows(
        detail,
        splitsByItemId,
        itemGroups
      );
      setRows(hydrated.rows);
      setEnableSplit(hydrated.enableSplit);
      setEnableGstBreakdown(readQuotationGstBreakdownPreference(detail.id));
      setTerms(hydrated.terms);
      setHeader(quotationDetailToHeaderValues(detail));
      setHydratedFromServer(true);
      setIsDirty(false);
      setHighlightSubmitMasterData(false);
    })();
  }, [
    hydratedFromServer,
    itemGroups,
    loadQuotationLineMaps,
    quotationIdFromRoute,
    quotationQuery.data,
  ]);

  React.useEffect(() => {
    const detail = quotationQuery.data;
    if (!detail || !hydratedFromServer || itemGroups.length === 0) return;

    setRows((prev) => {
      let changed = false;
      const next = prev.map((row) => {
        const serverId = row.serverLineId;
        if (!serverId) return row;
        const item = detail.items.find((line) => line.id === serverId);
        if (!item) return row;

        const key = catalogItemKeyFromQuotationLineItem(item, itemGroups);
        if (!key || catalogItemKeysEqual(key, row.catalogItemKey)) {
          return row;
        }

        changed = true;
        return applyQuotationCatalogKeyToUiRow(
          row,
          key,
          itemGroups,
          catalogHints
        );
      });
      return changed ? next : prev;
    });
  }, [catalogHints, hydratedFromServer, itemGroups, quotationQuery.data]);

  const markDirty = React.useCallback(() => {
    setIsDirty(true);
  }, []);

  const persistGstBreakdownPreference = React.useCallback(
    (enabled: boolean) => {
      const id = quotationIdFromRoute ?? quotationId;
      if (!id) return;
      writeQuotationGstBreakdownPreference(id, enabled);
    },
    [quotationId, quotationIdFromRoute]
  );

  const handleHeaderChange = React.useCallback(
    (patch: Partial<QuotationHeaderFormValues>) => {
      setHeader((prev) => ({ ...prev, ...patch }));
      setHeaderFieldErrors({});
      markDirty();
    },
    [markDirty]
  );

  const invalidateLeads = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("leads", "list"),
    });
  }, [queryClient]);

  const invalidateCustomers = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("customers", "list"),
    });
  }, [queryClient]);

  const invalidateQuotationDetail = React.useCallback(async () => {
    if (!quotationIdFromRoute) return;
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("quotations", "detail", quotationIdFromRoute),
    });
  }, [queryClient, quotationIdFromRoute]);

  const selectParty = React.useCallback(
    (party: EnquiryPartyOption) => {
      handleHeaderChange({
        partyValue: party.value,
        mobile: party.mobile,
        partyTypeLabel: party.typeLabel,
      });
    },
    [handleHeaderChange]
  );

  const syncPartyFieldsFromMaster = React.useCallback(
    async (phone: string, typeLabel: "Customer" | "Lead") => {
      handleHeaderChange({ mobile: phone, partyTypeLabel: typeLabel });
      await invalidateQuotationDetail();
    },
    [handleHeaderChange, invalidateQuotationDetail]
  );

  const resolvePartyValueForEdit = React.useCallback((): string => {
    const fromHeader = header.partyValue.trim();
    if (fromHeader) return fromHeader;
    const detail = quotationQuery.data ?? null;
    const enquiry = enquiryQuery.data ?? null;
    if (detail?.customerId) return `customer:${detail.customerId}`;
    if (detail?.leadId) return `lead:${detail.leadId}`;
    if (enquiry?.customerId) return `customer:${enquiry.customerId}`;
    if (enquiry?.leadId) return `lead:${enquiry.leadId}`;
    return "";
  }, [enquiryQuery.data, header.partyValue, quotationQuery.data]);

  const onEditParty = React.useCallback(() => {
    const partyValue = resolvePartyValueForEdit();
    const parsed = parseEnquiryPartyValue(partyValue);
    if (!parsed) {
      toast.error("Select a customer or lead first");
      return;
    }
    if (parsed.kind === "customer") {
      const customer =
        customersQuery.data?.items.find((row) => row.id === parsed.id) ?? null;
      if (!customer) {
        toast.error("Could not load customer", {
          description: "Try refreshing the page or re-select the party.",
        });
        return;
      }
      setEditCustomer(customer);
      return;
    }
    const lead =
      leadsQuery.data?.items.find((row) => row.id === parsed.id) ?? null;
    if (!lead) {
      toast.error("Could not load lead", {
        description: "Try refreshing the page or re-select the party.",
      });
      return;
    }
    setEditLead(lead);
  }, [
    customersQuery.data?.items,
    leadsQuery.data?.items,
    resolvePartyValueForEdit,
  ]);

  React.useEffect(() => {
    if (quotationIdFromRoute) return;
    const preferred = defaultSalesExecutiveIdForAuthUser(
      authUser?.id,
      executiveOptions
    );
    if (!preferred) return;
    setHeader((prev) =>
      prev.salesExecutiveId.trim()
        ? prev
        : { ...prev, salesExecutiveId: preferred }
    );
  }, [authUser?.id, executiveOptions, quotationIdFromRoute]);

  const handleRowsChange: React.Dispatch<
    React.SetStateAction<QuotationUiRow[]>
  > = React.useCallback(
    (action) => {
      setRows(action);
      markDirty();
    },
    [markDirty]
  );

  const handleEnableSplitChange = React.useCallback(
    (value: boolean) => {
      if (!value) {
        setRows((prev) => quotationUiRowsAfterSplitDisabled(prev));
      }
      setEnableSplit(value);
      markDirty();
    },
    [markDirty]
  );

  const handleEnableGstBreakdownChange = React.useCallback(
    (enabled: boolean) => {
      setEnableGstBreakdown(enabled);
      persistGstBreakdownPreference(enabled);
      markDirty();
      if (!enabled) return;
      const missing = quotationUiRowIdsMissingGstRate(
        rows,
        catalogHints,
        catalogTempItems
      );
      if (missing.length === 0) return;
      toast.error("Missing GST rate", {
        description: quotationGstRateGapUserMessage(missing.length),
      });
    },
    [
      catalogHints,
      catalogTempItems,
      markDirty,
      persistGstBreakdownPreference,
      rows,
    ]
  );

  const openMockCreate = React.useCallback((rowId: string) => {
    setMockCreateRowId(rowId);
    setMockCreateOpen(true);
  }, []);

  const refreshQuotationCatalog = React.useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: createQueryKey("items", "quotation-catalog"),
      }),
      queryClient.invalidateQueries({
        queryKey: createQueryKey("inventory", "quotation-catalog-hints"),
      }),
      queryClient.invalidateQueries({
        queryKey: createQueryKey("temp-items", "list"),
      }),
    ]);
    await Promise.all([
      itemsQuery.refetch(),
      inventoryHintsQuery.refetch(),
      tempItemsQuery.refetch(),
    ]);
  }, [inventoryHintsQuery, itemsQuery, queryClient, tempItemsQuery]);

  const onEditCatalogKey = React.useCallback(
    (catalogKey: string) => {
      const parsed = parseCatalogItemKey(catalogKey.trim());
      if (!parsed) {
        toast.error("Select an item or mock first");
        return;
      }
      if (parsed.kind === "item") {
        const item =
          itemsQuery.data?.find(
            (catalogItem) => catalogItem.id === parsed.id
          ) ?? null;
        if (!item) {
          toast.error("Could not load item", {
            description: "Try refreshing the page or re-select the line item.",
          });
          return;
        }
        setEditCatalogItem(item);
        return;
      }
      const mock =
        tempItemsQuery.data?.items.find((temp) => temp.id === parsed.id) ??
        null;
      if (!mock) {
        toast.error("Could not load mock", {
          description: "Try refreshing the page or re-select the line item.",
        });
        return;
      }
      setEditLineMock(mock);
    },
    [itemsQuery.data, tempItemsQuery.data?.items]
  );

  const onEditLineItem = React.useCallback(
    (rowId: string) => {
      const catalogKey =
        rows.find((line) => line.id === rowId)?.catalogItemKey.trim() ?? "";
      if (!catalogKey) {
        toast.error("Select an item or mock first");
        return;
      }
      onEditCatalogKey(catalogKey);
    },
    [onEditCatalogKey, rows]
  );

  const convertMockFormDefaults = React.useMemo((): ItemFormValues => {
    if (!convertSourceLineMock) return ITEM_FORM_DEFAULTS;
    return mockToItemFormValues(convertSourceLineMock);
  }, [convertSourceLineMock]);

  const editCatalogItemFormDefaults = React.useMemo((): ItemFormValues => {
    if (!editCatalogItem) return ITEM_FORM_DEFAULTS;
    return itemToFormValues(editCatalogItem);
  }, [editCatalogItem]);

  const editLineMockFormDefaults = React.useMemo((): TempItemFormValues => {
    if (!editLineMock) return TEMP_ITEM_FORM_DEFAULTS;
    return tempItemToFormValues(editLineMock);
  }, [editLineMock]);

  const activeQuotationId = quotationIdFromRoute ?? quotationId;

  const readOnly = detail != null && !isQuotationDraftStatus(detail.status);
  const detailsEditable = !readOnly;
  const detailsMode: "editable" | "readonly" = detailsEditable
    ? "editable"
    : "readonly";
  const showQuotationExportActions = Boolean(activeQuotationId);
  const showQuotationCancelAction =
    Boolean(activeQuotationId) &&
    detail != null &&
    isQuotationDraftStatus(detail.status);
  const quotationReferenceId = detail?.referenceId?.trim() || null;
  const headerPending = isSaving || isSubmitting || quotationQuery.isLoading;

  const formValuesFromUi = React.useCallback(
    () =>
      quotationUiRowsToFormValues({
        rows,
        enableSplit,
        termsAndConditions: terms,
        reason: detail?.reason ?? "",
        catalogGroups: itemGroups,
      }),
    [detail?.reason, enableSplit, itemGroups, rows, terms]
  );

  const validateDownloadGates = React.useCallback(
    () =>
      validateQuotationDownload({
        formValues: formValuesFromUi(),
        enableGstBreakdown,
        catalogHints,
        catalogTempItems,
      }),
    [catalogHints, catalogTempItems, enableGstBreakdown, formValuesFromUi]
  );

  const validateSubmitGates = React.useCallback(
    () =>
      validateQuotationSubmit({
        formValues: formValuesFromUi(),
        enableGstBreakdown,
        catalogHints,
        catalogTempItems,
        partyValue: header.partyValue,
      }),
    [
      catalogHints,
      catalogTempItems,
      enableGstBreakdown,
      formValuesFromUi,
      header.partyValue,
    ]
  );

  const submitMasterMockHighlights = React.useMemo(() => {
    if (!highlightSubmitMasterData) {
      return { lineItemRowIds: new Set<string>() };
    }
    return quotationUiMockHighlightTargets(rows);
  }, [highlightSubmitMasterData, rows]);

  const highlightLeadConversion =
    highlightSubmitMasterData &&
    quotationPartyNeedsLeadConversion(header.partyValue);

  React.useEffect(() => {
    if (!highlightSubmitMasterData) return;
    const needsLead = quotationPartyNeedsLeadConversion(header.partyValue);
    const mockTargets = quotationUiMockHighlightTargets(rows);
    const needsMock = mockTargets.lineItemRowIds.size > 0;
    if (!needsLead && !needsMock) {
      setHighlightSubmitMasterData(false);
    }
  }, [header.partyValue, highlightSubmitMasterData, rows]);

  const onRequestQuotationExportDownload = React.useCallback(
    (format: QuotationExportFormat) => {
      if (!activeQuotationId || (isDirty && !readOnly)) {
        toast.error("Save the quotation before downloading");
        return;
      }
      const exportGate = validateDownloadGates();
      if (!exportGate.ok) {
        toast.error(exportGate.message);
        return;
      }
      setPendingExportFormat(format);
      setExportDownloadDialogOpen(true);
    },
    [activeQuotationId, isDirty, readOnly, validateDownloadGates]
  );

  const onDownloadQuotationExport = React.useCallback(
    async (
      format: QuotationExportFormat,
      contentOptions: QuotationExportContentOptions
    ) => {
      if (!activeQuotationId || (isDirty && !readOnly)) {
        toast.error("Save the quotation before downloading");
        return;
      }
      const exportGate = validateDownloadGates();
      if (!exportGate.ok) {
        toast.error(exportGate.message);
        return;
      }
      setIsExportingQuotation(true);
      try {
        const [itemsRefetch, tempItemsRefetch] = await Promise.all([
          itemsQuery.refetch(),
          tempItemsQuery.refetch(),
        ]);
        const exportCatalogItems = itemsRefetch.data ?? itemsQuery.data ?? [];
        const exportCatalogTempItems =
          tempItemsRefetch.data?.items ?? catalogTempItems;

        const partyDisplayName = resolveQuotationPartyDisplayName({
          header,
          detail,
          enquiry: enquiryQuery.data ?? null,
          partyOptions,
        });
        const companyByType = await loadCompanyDetailSettingsByType();
        const companyHeader = companyDetailsForQuotationExport(companyByType);
        const exportDoc = buildQuotationExportDocument({
          companyTitle: companyHeader.companyTitle,
          companyMobile: companyHeader.companyMobile,
          companyEmail: companyHeader.companyEmail,
          companyAddress: companyHeader.companyAddress,
          party: resolveQuotationExportParty({
            header,
            partyDisplayName,
            detail,
            enquiry: enquiryQuery.data ?? null,
            customers: customersQuery.data?.items ?? [],
            leads: leadsQuery.data?.items ?? [],
          }),
          termsAndConditions: terms,
          enableSplit,
          enableGstBreakdown,
          includeDescription: contentOptions.includeDescription,
          includeImage: contentOptions.includeImage,
          includeRemarks: contentOptions.includeRemarks,
          rows,
          tableOptions: {
            resolveItemLabel: (key) =>
              resolveQuotationCatalogItemLabel(key, itemGroups),
            resolveUom: (key) =>
              resolveQuotationCatalogItemUom(key, itemGroups),
            resolveItemDescription: (key) =>
              resolveQuotationCatalogItemDescription(
                key,
                exportCatalogItems,
                exportCatalogTempItems
              ),
            resolveItemImageUrl: (key) =>
              resolveQuotationCatalogItemImageUrl(
                key,
                exportCatalogItems,
                exportCatalogTempItems
              ),
            resolveAmount: (row, qty) =>
              quotationLineAmountForDisplay(
                qty,
                row.unitPrice,
                row.lineTotal,
                quotationUiRowIsServiceCatalogLine(row, itemGroups)
              ),
            formatPrice: (unitPrice) => formatCatalogMoneyForDisplay(unitPrice),
            resolveGstBreakdown: enableGstBreakdown
              ? (row, qty) => {
                  const amount = quotationLineAmountForDisplay(
                    qty,
                    row.unitPrice,
                    row.lineTotal,
                    quotationUiRowIsServiceCatalogLine(row, itemGroups)
                  );
                  return quotationLineGstBreakdownForDisplay(
                    amount,
                    quotationResolvedGstRateForCatalogKey(
                      row.catalogItemKey,
                      catalogHints,
                      catalogTempItems
                    )
                  );
                }
              : undefined,
          },
        });
        const numberLabel = detail?.quotationNumber
          ? formatQuotationNumberForDisplay(detail.quotationNumber)
          : activeQuotationId;
        const filenameBase =
          numberLabel === "—" ? `quotation-${activeQuotationId}` : numberLabel;
        await downloadQuotationExportDocument(exportDoc, format, filenameBase);
      } catch (error) {
        toast.error(
          format === "pdf"
            ? "Could not download PDF"
            : "Could not download Excel",
          { description: userFacingApiMessage(error) }
        );
      } finally {
        setIsExportingQuotation(false);
      }
    },
    [
      activeQuotationId,
      catalogHints,
      catalogTempItems,
      customersQuery.data?.items,
      detail,
      enableGstBreakdown,
      enableSplit,
      enquiryQuery.data,
      header,
      isDirty,
      readOnly,
      itemGroups,
      itemsQuery,
      tempItemsQuery,
      leadsQuery.data?.items,
      partyOptions,
      rows,
      terms,
      validateDownloadGates,
    ]
  );

  const breadcrumbLastLabel = React.useMemo(() => {
    const number = detail?.quotationNumber;
    if (!number) return undefined;
    const label = formatQuotationNumberForDisplay(number);
    return label === "—" ? undefined : label;
  }, [detail?.quotationNumber]);

  const headerTitle = React.useMemo(() => {
    const unsaved = !activeQuotationId || isDirty;
    const status = detail?.status;
    const isDraft =
      status == null || status === "" || isQuotationDraftStatus(status);
    const workflowLabel = status ? formatQuotationStatus(status) : "Draft";
    return (
      <DocumentHeaderStatusBadges>
        {workflowLabel !== "—" ? (
          status ? (
            <QuotationStatusBadge status={status} />
          ) : (
            <StatusBadge status="Draft" compact />
          )
        ) : null}
        {isDraft ? (
          unsaved ? (
            <StatusBadge status="Not saved" tone="warning" compact />
          ) : activeQuotationId ? (
            <StatusBadge status="Saved" tone="success" compact />
          ) : null
        ) : isQuotationSubmittedStatus(status) ? (
          <StatusBadge status="Saved" tone="success" compact />
        ) : null}
      </DocumentHeaderStatusBadges>
    );
  }, [activeQuotationId, detail?.status, isDirty]);

  const onBack = React.useCallback(() => {
    confirmNavigation(() => router.push(SELLING_QUOTATIONS_ROUTE));
  }, [confirmNavigation, router]);

  const setQuotationTab = React.useCallback(
    (tab: QuotationDetailTab) => {
      router.replace(`${pathname}${quotationDetailTabQuery(tab)}`, {
        scroll: false,
      });
    },
    [pathname, router]
  );
  const openQuotationFinance = (action: "payment" | "expense") => {
    if (!quotationReferenceId) {
      toast.error(
        action === "payment"
          ? "Save this quotation before recording a payment."
          : "Save this quotation before recording an expense."
      );
      return;
    }
    setRecordAction(action);
    setQuotationTab("ledgers");
  };

  const handleCancelQuotation = React.useCallback(
    async (reasonCode: string) => {
      if (!activeQuotationId) return;
      setIsCancellingQuotation(true);
      try {
        await markQuotationCancelledById(activeQuotationId, reasonCode);
        await invalidateQuotationListAndDetail(queryClient, activeQuotationId);
        toast.success("Quotation cancelled");
        setCancelQuotationDialogOpen(false);
        router.push(SELLING_QUOTATIONS_ROUTE);
      } catch (error) {
        toast.error("Could not cancel quotation", {
          description: userFacingApiMessage(error),
        });
      } finally {
        setIsCancellingQuotation(false);
      }
    },
    [activeQuotationId, queryClient, router]
  );

  React.useEffect(() => {
    if (retainSubmitMasterDataHighlightOnTabChangeRef.current) {
      retainSubmitMasterDataHighlightOnTabChangeRef.current = false;
      return;
    }
    setHighlightSubmitMasterData(false);
  }, [activeTab]);

  React.useEffect(() => {
    if (!activityFocusId || activeTab === "activity") {
      return;
    }
    router.replace(
      `${pathname}${quotationDetailTabQuery("activity", {
        activityId: activityFocusId,
      })}`,
      { scroll: false }
    );
  }, [activeTab, activityFocusId, pathname, router]);

  const clearActivityFocusFromUrl = React.useCallback(() => {
    if (!activityFocusId) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete(QUOTATION_DETAIL_ACTIVITY_ID_PARAM);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [activityFocusId, pathname, router, searchParams]);

  const referenceQuickLinksQuery = useReferenceQuickLinks(
    detail?.referenceId,
    {
      currentStage: "quotation",
      enquiryId: detail?.enquiryId ?? linkedEnquiryId,
      quotationId: activeQuotationId,
      enquiryNumber: enquiryQuery.data?.enquiryNumber,
      quotationNumber: detail?.quotationNumber,
    },
    queriesEnabled && Boolean(detail?.referenceId)
  );
  const linkedSalesOrderHref = detail?.salesOrderId
    ? sellingSalesOrderDetailRoute(detail.salesOrderId)
    : null;
  const quickLinks = [
    ...(referenceQuickLinksQuery.data ?? []),
    ...(linkedSalesOrderHref &&
    !referenceQuickLinksQuery.data?.some(
      (link) => link.href === linkedSalesOrderHref
    )
      ? [
          {
            id: linkedSalesOrderHref,
            label: "Sales order",
            href: linkedSalesOrderHref,
          },
        ]
      : []),
  ];

  const persistSave = async (): Promise<string | null> => {
    if (promptQuotationGstRateGapsIfNeeded()) {
      return null;
    }

    let headerForSave: QuotationHeaderFormValues | null = null;
    if (detailsEditable) {
      const headerParsed = quotationHeaderFormSchema.safeParse(header);
      if (!headerParsed.success) {
        const partyIssue = headerParsed.error.issues.find((issue) =>
          issue.path.includes("partyValue")
        );
        const mobileIssue = headerParsed.error.issues.find((issue) =>
          issue.path.includes("mobile")
        );
        const execIssue = headerParsed.error.issues.find((issue) =>
          issue.path.includes("salesExecutiveId")
        );
        const backupIssue = headerParsed.error.issues.find((issue) =>
          issue.path.includes("backupExecutiveIds")
        );
        const referredByIssue = headerParsed.error.issues.find((issue) =>
          issue.path.includes("referredBy")
        );
        setHeaderFieldErrors({
          partyValue: partyIssue?.message,
          mobile: mobileIssue?.message,
          salesExecutiveId: execIssue?.message,
          backupExecutiveIds: backupIssue?.message,
          referredBy: referredByIssue?.message,
        });
        toast.error(
          partyIssue?.message ??
            mobileIssue?.message ??
            execIssue?.message ??
            backupIssue?.message ??
            referredByIssue?.message ??
            "Complete Details before saving"
        );
        return null;
      }
      headerForSave = headerParsed.data;
    }

    const formValues = formValuesFromUi();
    const parsed = quotationSaveFormSchema.safeParse(formValues);
    if (!parsed.success) {
      const nextSplitErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        if (
          issue.message === QUOTATION_SPLIT_OVER_ALLOCATED_MESSAGE &&
          issue.path[0] === "lines" &&
          typeof issue.path[1] === "number"
        ) {
          const line = formValues.lines[issue.path[1]];
          if (line?.clientKey) {
            nextSplitErrors[line.clientKey] = issue.message;
          }
        }
      }
      setSplitAllocationErrorByRowId(nextSplitErrors);
      toast.error(quotationSaveValidationToastMessage(parsed.error));
      return null;
    }
    setSplitAllocationErrorByRowId({});

    setIsSaving(true);
    try {
      let savedId = quotationId;
      if (quotationId) {
        const patchBody = quotationFormToPatchRequest(parsed.data, {
          header: headerForSave,
        });
        const previousItems = quotationQuery.data?.items ?? detail?.items ?? [];
        await saveQuotationDraftById(quotationId, {
          previousItems,
          patch: patchBody,
          formLines: parsed.data.lines,
        });
        const updated = await getQuotationById(quotationId);
        savedId = updated.id;
        queryClient.setQueryData(quotationDetailQueryKey(quotationId), updated);
        const { splitsByItemId } = await loadQuotationLineMaps(updated.items);
        const hydrated = quotationDetailToUiRows(
          updated,
          splitsByItemId,
          itemGroups,
          { enableSplit: parsed.data.enableSplit }
        );
        setRows(
          quotationUiRowsWithDraftRemarks(hydrated.rows, parsed.data.lines)
        );
        setEnableSplit(hydrated.enableSplit);
        writeQuotationGstBreakdownPreference(updated.id, enableGstBreakdown);
        setTerms(hydrated.terms);
        if (isQuotationDraftStatus(updated.status) && headerForSave) {
          setHeader(
            quotationHeaderAfterDraftPatchSave({
              savedDetail: updated,
              headerSaved: headerForSave,
              detailsEditable,
            })
          );
        }
      } else {
        const created = await createQuotation(
          quotationFormToCreateRequest(parsed.data, {
            enquiryId: fromEnquiry ? (detail?.enquiryId ?? null) : null,
            header: headerForSave,
          })
        );
        savedId = created.id;
        setQuotationId(created.id);
        const { splitsByItemId } = await loadQuotationLineMaps(created.items);
        const hydrated = quotationDetailToUiRows(
          created,
          splitsByItemId,
          itemGroups,
          { enableSplit: parsed.data.enableSplit }
        );
        setRows(
          quotationUiRowsWithDraftRemarks(hydrated.rows, parsed.data.lines)
        );
        setEnableSplit(hydrated.enableSplit);
        writeQuotationGstBreakdownPreference(created.id, enableGstBreakdown);
        setTerms(hydrated.terms);
        router.replace(
          `${sellingQuotationDetailRoute(created.id)}${quotationDetailTabQuery(activeTab)}`
        );
      }
      setIsDirty(false);
      setHydratedFromServer(true);
      if (savedId) {
        await invalidateQuotationListAndDetail(queryClient, savedId);
      }
      toast.success("Quotation saved");
      return savedId;
    } catch (error) {
      toast.error("Could not save quotation", {
        description: userFacingApiMessage(error),
      });
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const onRequestSubmitQuotation = () => {
    const formValues = formValuesFromUi();
    const submitGate = validateSubmitGates();
    if (!submitGate.ok) {
      const masterMessage = quotationSubmitMasterDataMessage(
        header.partyValue,
        formValues.lines
      );
      const isMasterDataBlock =
        Boolean(masterMessage) && submitGate.message === masterMessage;
      if (isMasterDataBlock) {
        setHighlightSubmitMasterData(true);
        const needsLead = quotationPartyNeedsLeadConversion(header.partyValue);
        const needsMock = quotationFormUsesMockCatalogKeys(formValues.lines);
        if (needsLead) {
          retainSubmitMasterDataHighlightOnTabChangeRef.current = true;
          setQuotationTab("details");
        } else if (needsMock) {
          retainSubmitMasterDataHighlightOnTabChangeRef.current = true;
          setQuotationTab("quotation");
        }
      }
      toast.error(submitGate.message);
      return;
    }
    setSubmitConfirmOpen(true);
  };

  const confirmSubmitQuotation = async (isCredited: boolean) => {
    let id = quotationId;
    if (!id || isDirty) {
      id = await persistSave();
    }
    if (!id) return;

    setIsSubmitting(true);
    try {
      const updated = await submitQuotationById(id, isCredited);
      queryClient.setQueryData(quotationDetailQueryKey(id), updated);
      await invalidateQuotationListAndDetail(queryClient, id);
      setSubmitConfirmOpen(false);
      toast.success("Quotation submitted");
      setHighlightSubmitMasterData(false);
      setIsDirty(false);
      if (updated.salesOrderId) {
        router.push(sellingSalesOrderDetailRoute(updated.salesOrderId));
      }
    } catch (error) {
      toast.error("Could not submit quotation", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitToSalesOrderConfirmation = (
    <QuotationCreditAdvanceDialog
      open={submitConfirmOpen}
      onOpenChange={(open) => {
        if (!isSubmitting) setSubmitConfirmOpen(open);
      }}
      quotationNumberLabel={
        detail?.quotationNumber
          ? formatQuotationNumberForDisplay(detail.quotationNumber)
          : undefined
      }
      busy={isSubmitting}
      onConfirm={(isCredited) => void confirmSubmitQuotation(isCredited)}
    />
  );

  const headerActions = (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={headerPending || isExportingQuotation}
              className="gap-1.5"
            />
          }
        >
          Actions
          <ChevronDown className="size-4 opacity-50" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => openQuotationFinance("payment")}>
              Record Payment
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openQuotationFinance("expense")}>
              Record Expense
            </DropdownMenuItem>
            {showQuotationExportActions ? (
              <>
                <DropdownMenuItem
                  disabled={isExportingQuotation}
                  onClick={() => onRequestQuotationExportDownload("pdf")}
                >
                  Download as PDF
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={isExportingQuotation}
                  onClick={() => onRequestQuotationExportDownload("excel")}
                >
                  Download as Excel
                </DropdownMenuItem>
              </>
            ) : null}
            {showQuotationCancelAction ? (
              <DropdownMenuItem
                variant="destructive"
                disabled={isCancellingQuotation}
                onClick={() => setCancelQuotationDialogOpen(true)}
              >
                Cancel quotation
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={headerPending}
        onClick={onBack}
      >
        Back
      </Button>
      {!readOnly ? (
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={headerPending || (Boolean(activeQuotationId) && !isDirty)}
            onClick={() => void persistSave()}
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Saving…
              </>
            ) : (
              <>
                <span className="sm:hidden">Save draft</span>
                <span className="hidden sm:inline">Save as Draft</span>
              </>
            )}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            disabled={headerPending || isSaving || isSubmitting}
            onClick={onRequestSubmitQuotation}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Submitting…
              </>
            ) : (
              <>
                <span className="sm:hidden">Submit</span>
                <span className="hidden sm:inline">Submit to Sales Order</span>
              </>
            )}
          </Button>
        </>
      ) : null}
    </>
  );

  if (quotationIdFromRoute && quotationQuery.isError) {
    return (
      <>
        <DashboardChrome actions={headerActions} />
        <ErrorState title="Could not load quotation" />
        {submitToSalesOrderConfirmation}
      </>
    );
  }

  return (
    <>
      <DashboardChrome
        title={headerTitle}
        breadcrumbLastLabel={breadcrumbLastLabel}
        actions={headerActions}
      />

      <PageContainer className="pb-10 md:pb-12">
        <ContentArea className="gap-6 pb-2">
          <Tabs
            value={activeTab}
            onValueChange={(value) =>
              setQuotationTab(value as QuotationDetailTab)
            }
            className={cn(
              "w-full min-w-0 gap-4",
              readOnly && DOCUMENT_REVIEW_FIELDSET_CLASS
            )}
          >
            <DocumentQuickLinksEdgePill links={quickLinks} />
            <div className="relative w-full min-w-0 pb-3">
              <div className="flex min-w-0 flex-col gap-4">
                <div className="-mx-1 min-w-0 [scrollbar-width:none] overflow-x-auto overscroll-x-contain px-1 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  <TabsList
                    variant="line"
                    className="w-max max-w-none gap-3 pr-2 sm:gap-4"
                  >
                    <TabsTrigger value="details" className="flex-none px-0">
                      Details
                    </TabsTrigger>
                    <TabsTrigger value="quotation" className="flex-none px-0">
                      Quotation
                    </TabsTrigger>
                    <TabsTrigger value="activity" className="flex-none px-0">
                      <span className="sm:hidden">Activity</span>
                      <span className="hidden sm:inline">
                        Activity Timeline
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="ledgers" className="flex-none px-0">
                      Ledgers
                    </TabsTrigger>
                  </TabsList>
                </div>
                {activeTab === "quotation" ? (
                  <QuotationQuotationTabToggles
                    enableSplit={enableSplit}
                    onEnableSplitChange={handleEnableSplitChange}
                    enableGstBreakdown={enableGstBreakdown}
                    onEnableGstBreakdownChange={handleEnableGstBreakdownChange}
                    readOnly={readOnly}
                  />
                ) : null}
              </div>
            </div>

            <TabsContent value="details" className="relative min-w-0">
              <QuotationDetailsTab
                mode={detailsMode}
                fromEnquiry={fromEnquiry}
                detail={detail}
                enquiry={enquiryQuery.data ?? null}
                enquiryLoading={fromEnquiry && enquiryQuery.isLoading}
                header={header}
                onHeaderChange={handleHeaderChange}
                partyOptions={partyOptions}
                partyOptionsLoading={
                  customersQuery.isLoading || leadsQuery.isLoading
                }
                executiveOptions={executiveOptions}
                executivesLoading={usersQuery.isLoading}
                salesExecutiveNameById={salesExecutiveNameById}
                draftEditable={!readOnly}
                partyError={headerFieldErrors.partyValue}
                highlightLeadConversion={highlightLeadConversion}
                mobileError={headerFieldErrors.mobile}
                salesExecutiveError={headerFieldErrors.salesExecutiveId}
                backupExecutiveError={headerFieldErrors.backupExecutiveIds}
                referredByError={headerFieldErrors.referredBy}
                hasSavedQuotation={Boolean(activeQuotationId)}
                onNewLead={
                  detailsEditable ? () => setCreateLeadOpen(true) : undefined
                }
                onEditParty={detailsEditable ? onEditParty : undefined}
              />
            </TabsContent>

            <TabsContent value="quotation" className="relative min-w-0">
              <QuotationItemsEditor
                rows={rows}
                onRowsChange={handleRowsChange}
                enableSplit={enableSplit}
                onEnableSplitChange={handleEnableSplitChange}
                enableGstBreakdown={enableGstBreakdown}
                terms={terms}
                onTermsChange={(value) => {
                  setTerms(value);
                  markDirty();
                }}
                itemComboboxGroups={itemGroups}
                catalogHints={catalogHints}
                facilityDirectory={facilityDirectory}
                catalogLoading={catalogLoading}
                catalogTempItems={catalogTempItems}
                readOnly={readOnly}
                highlightMockLineItemRowIds={
                  submitMasterMockHighlights.lineItemRowIds
                }
                splitAllocationErrorByRowId={splitAllocationErrorByRowId}
                onCreateMock={readOnly ? undefined : openMockCreate}
                onEditLineItem={readOnly ? undefined : onEditLineItem}
              />
            </TabsContent>

            <TabsContent value="activity" className="relative min-w-0">
              <section className="w-full min-w-0">
                <DocumentActivityTimelineTab
                  referenceId={detail?.referenceId ?? null}
                  documentNumber={
                    detail?.quotationNumber
                      ? formatQuotationNumberForDisplay(detail.quotationNumber)
                      : null
                  }
                  stageLabel="Sales Quotation"
                  documentKind="quotation"
                  enabled={Boolean(detail?.referenceId)}
                  focusActivityId={activityFocusId}
                  onFocusActivityHandled={clearActivityFocusFromUrl}
                />
              </section>
            </TabsContent>

            <TabsContent value="ledgers" className="relative min-w-0">
              <section className="w-full min-w-0">
                <SalesOrderLedgersTab
                  key={recordAction ?? "ledgers"}
                  referenceId={quotationReferenceId}
                  partyName={detail?.customerName ?? detail?.leadName ?? null}
                  documentLabel="Quotation"
                  stageId={detail?.quotationNumber ?? null}
                  recordAction={
                    recordAction === "payment" || recordAction === "expense"
                      ? recordAction
                      : null
                  }
                  onCloseRecord={() => setRecordAction(null)}
                  onRecorded={async (message) => {
                    await queryClient.invalidateQueries({
                      queryKey: createQueryKey("sales-ledgers"),
                    });
                    toast.success(message);
                  }}
                />
              </section>
            </TabsContent>
          </Tabs>
          <div className="min-h-10 shrink-0 md:min-h-12" aria-hidden />
        </ContentArea>
      </PageContainer>
      <MockDialog
        open={mockCreateOpen}
        onOpenChange={(open) => {
          setMockCreateOpen(open);
          if (!open) {
            setMockCreateRowId(null);
          }
        }}
        mode="create"
        defaultValues={TEMP_ITEM_FORM_DEFAULTS}
        onSubmitForm={async (values) => {
          try {
            const created = await createTempItem(
              toTempItemCreateRequest(values)
            );
            await persistCatalogSkuFormImage(
              { kind: "temp", id: created.id },
              values
            );
            const [itemsResult, inventoryResult, tempItemsResult] =
              await Promise.all([
                itemsQuery.refetch(),
                inventoryHintsQuery.refetch(),
                tempItemsQuery.refetch(),
              ]);
            const freshItems = itemsResult.data ?? [];
            const freshTempItems = tempItemsResult.data?.items ?? [];
            const freshGroups = quotationItemComboboxGroups(
              freshItems,
              freshTempItems
            );
            const freshHints = buildQuotationCatalogHints(
              freshItems,
              inventoryResult.data ?? []
            );
            if (mockCreateRowId != null) {
              const catalogKey = toCatalogItemKey("temp", created.id);
              setRows((prev) =>
                prev.map((row) => {
                  if (row.id !== mockCreateRowId) return row;
                  return applyQuotationCatalogKeyToUiRow(
                    row,
                    catalogKey,
                    freshGroups,
                    freshHints
                  );
                })
              );
              markDirty();
            }
            setMockCreateOpen(false);
            setMockCreateRowId(null);
            toast.success("Mock created");
          } catch (error) {
            toast.error("Could not create mock", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      {editCatalogItem ? (
        <ItemDialog
          open={Boolean(editCatalogItem)}
          onOpenChange={(open) => {
            if (!open) setEditCatalogItem(null);
          }}
          mode="edit"
          defaultValues={editCatalogItemFormDefaults}
          onSubmitForm={async (values) => {
            try {
              await updateItemById(
                editCatalogItem.id,
                toItemUpdateRequest(values)
              );
              await persistCatalogSkuFormImage(
                { kind: "item", id: editCatalogItem.id },
                values
              );
              await refreshQuotationCatalog();
              setEditCatalogItem(null);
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
      {editLineMock ? (
        <MockDialog
          open={Boolean(editLineMock)}
          onOpenChange={(open) => {
            if (!open) setEditLineMock(null);
          }}
          mode="edit"
          sourceStatus={editLineMock.status}
          defaultValues={editLineMockFormDefaults}
          onConvertToItem={
            isActiveLeadOrMock(editLineMock.status)
              ? () => {
                  setConvertSourceLineMock(editLineMock);
                  setConvertMockToItemOpen(true);
                  setEditLineMock(null);
                }
              : undefined
          }
          onSubmitForm={async (values) => {
            try {
              await updateTempItemById(
                editLineMock.id,
                toTempItemUpdateRequest(values)
              );
              await persistCatalogSkuFormImage(
                { kind: "temp", id: editLineMock.id },
                values
              );
              await refreshQuotationCatalog();
              setEditLineMock(null);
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
        open={convertMockToItemOpen}
        onOpenChange={(open) => {
          setConvertMockToItemOpen(open);
          if (!open) setConvertSourceLineMock(null);
        }}
        mode="create"
        createTitle="Create item from mock"
        submitCreateLabel="Create item"
        defaultValues={convertMockFormDefaults}
        onSubmitForm={async (values) => {
          if (!convertSourceLineMock) return;
          try {
            const created = await createItem(toItemCreateRequest(values));
            await persistCatalogSkuFormImage(
              { kind: "item", id: created.id },
              values
            );
            await refreshQuotationCatalog();
            const [itemsResult, inventoryResult, tempItemsResult] =
              await Promise.all([
                itemsQuery.refetch(),
                inventoryHintsQuery.refetch(),
                tempItemsQuery.refetch(),
              ]);
            const freshGroups = quotationItemComboboxGroups(
              itemsResult.data ?? [],
              tempItemsResult.data?.items ?? []
            );
            const freshHints = buildQuotationCatalogHints(
              itemsResult.data ?? [],
              inventoryResult.data ?? []
            );
            const itemCatalogKey = toCatalogItemKey("item", created.id);
            setRows((prev) =>
              quotationRowsAfterTempMockConvertedToItem(
                prev,
                convertSourceLineMock.id,
                itemCatalogKey,
                freshGroups,
                freshHints
              )
            );
            markDirty();
            setConvertSourceLineMock(null);
            toast.success("Item created");
          } catch (error) {
            toast.error("Could not create item", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      {editCustomer ? (
        <CustomerDialog
          open={Boolean(editCustomer)}
          onOpenChange={(open) => {
            if (!open) setEditCustomer(null);
          }}
          mode="edit"
          defaultValues={customerToFormValues(editCustomer)}
          onSubmitForm={async (values) => {
            try {
              const updated = await updateCustomerById(
                editCustomer.id,
                toCustomerUpdateRequest(values)
              );
              await invalidateCustomers();
              await customersQuery.refetch();
              await syncPartyFieldsFromMaster(updated.phone, "Customer");
              setEditCustomer(null);
              toast.success("Customer updated");
            } catch (error) {
              toast.error("Could not update customer", {
                description: userFacingApiMessage(error),
              });
              throw error;
            }
          }}
        />
      ) : null}
      {editLead ? (
        <LeadDialog
          open={Boolean(editLead)}
          onOpenChange={(open) => {
            if (!open) setEditLead(null);
          }}
          mode="edit"
          sourceStatus={editLead.status}
          defaultValues={leadToFormValues(editLead)}
          onConvertToCustomer={
            isActiveLeadOrMock(editLead.status)
              ? () => {
                  setConvertSourceLead(editLead);
                  setConvertCustomerOpen(true);
                  setEditLead(null);
                }
              : undefined
          }
          onSubmitForm={async (values) => {
            try {
              const updated = await updateLeadById(
                editLead.id,
                toLeadUpdateRequest(values)
              );
              await invalidateLeads();
              await leadsQuery.refetch();
              await syncPartyFieldsFromMaster(updated.phone, "Lead");
              setEditLead(null);
              toast.success("Lead updated");
            } catch (error) {
              toast.error("Could not update lead", {
                description: userFacingApiMessage(error),
              });
              throw error;
            }
          }}
        />
      ) : null}
      <CustomerDialog
        open={convertCustomerOpen}
        onOpenChange={(open) => {
          setConvertCustomerOpen(open);
          if (!open) setConvertSourceLead(null);
        }}
        mode="create"
        createTitle="Create customer from lead"
        submitCreateLabel="Create customer"
        defaultValues={
          convertSourceLead
            ? leadToCustomerFormValues(convertSourceLead)
            : CUSTOMER_FORM_DEFAULTS
        }
        onSubmitForm={async (values: CustomerFormValues) => {
          if (!convertSourceLead) return;
          try {
            const created = await createCustomer(
              toCustomerCreateRequest(values)
            );
            await invalidateCustomers();
            await invalidateLeads();
            await Promise.all([customersQuery.refetch(), leadsQuery.refetch()]);
            selectParty({
              value: `customer:${created.id}`,
              label: created.name,
              mobile: created.phone,
              typeLabel: "Customer",
            });
            setConvertSourceLead(null);
            markDirty();
            toast.success("Customer created");
          } catch (error) {
            toast.error("Could not create customer", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      <LeadDialog
        open={createLeadOpen}
        onOpenChange={setCreateLeadOpen}
        mode="create"
        onSubmitForm={async (values) => {
          try {
            const created = await createLead(toLeadCreateRequest(values));
            await invalidateLeads();
            await leadsQuery.refetch();
            selectParty({
              value: `lead:${created.id}`,
              label: created.name,
              mobile: created.phone,
              typeLabel: "Lead",
            });
            setCreateLeadOpen(false);
            toast.success("Lead created");
          } catch (error) {
            toast.error("Could not create lead", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      <QuotationExportDownloadDialog
        open={exportDownloadDialogOpen}
        onOpenChange={setExportDownloadDialogOpen}
        format={pendingExportFormat}
        busy={isExportingQuotation}
        onConfirm={(contentOptions) => {
          setExportDownloadDialogOpen(false);
          void onDownloadQuotationExport(pendingExportFormat, contentOptions);
        }}
      />
      {submitToSalesOrderConfirmation}
      <QuotationCancelDialog
        open={cancelQuotationDialogOpen}
        onOpenChange={setCancelQuotationDialogOpen}
        quotationLabel={
          detail?.quotationNumber
            ? formatQuotationNumberForDisplay(detail.quotationNumber)
            : undefined
        }
        busy={isCancellingQuotation}
        onConfirm={(reasonCode) => void handleCancelQuotation(reasonCode)}
      />
    </>
  );
}
