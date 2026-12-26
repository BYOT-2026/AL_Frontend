"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ErrorState } from "@/components/ui/error-state";
import { EnquiryStatusBadge } from "@/features/enquiry/components/enquiry-status-badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { createCustomer } from "@/features/customer/api/create-customer";
import { updateCustomerById } from "@/features/customer/api/update-customer";
import { CustomerDialog } from "@/features/customer/components/customer-dialog";
import { useCustomersList } from "@/features/customer/hooks/use-customers-list";
import {
  CUSTOMER_FORM_DEFAULTS,
  type CustomerFormValues,
} from "@/features/customer/model/customer-form.schema";
import {
  customerToFormValues,
  toCustomerCreateRequest,
  toCustomerUpdateRequest,
} from "@/features/customer/model/customer-form-mappers";
import type { Customer } from "@/features/customer/model/customer.types";
import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import {
  isDocumentNavigationBlocked,
  useUnsavedChangesGuard,
} from "@/features/dashboard/providers/unsaved-changes-provider";
import { createEnquiry } from "@/features/enquiry/api/create-enquiry";
import { addEnquiryItemById } from "@/features/enquiry/api/add-enquiry-item";
import { getEnquiryById } from "@/features/enquiry/api/get-enquiry";
import { markEnquiryCancelledById } from "@/features/enquiry/api/mark-enquiry-status";
import { EnquiryCancelDialog } from "@/features/enquiry/components/enquiry-cancel-dialog";
import { submitEnquiryById } from "@/features/enquiry/api/submit-enquiry";
import { quotationRouteAfterEnquirySubmit } from "@/features/quotation";
import {
  SalesOrderLedgersTab,
  type SalesOrderRecordAction,
} from "@/features/sales-order";
import { useReferenceQuickLinks } from "@/features/sales-cycle/hooks/use-reference-quick-links";
import { useQuotationForEnquiry } from "@/features/quotation/hooks/use-quotation-for-enquiry";
import { updateEnquiryById } from "@/features/enquiry/api/update-enquiry";
import { uploadEnquiryRequirements } from "@/features/enquiry/api/upload-enquiry-requirements";
import {
  CreateEnquiryScreen,
  type CreateEnquiryScreenHandle,
} from "@/features/enquiry/components/create-enquiry-screen";
import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import { useEnquiry } from "@/features/enquiry/hooks/use-enquiry";
import {
  enquiryExtractionsQueryKey,
  useEnquiryExtractions,
  useRetryEnquiryExtraction,
} from "@/features/enquiry/hooks/use-enquiry-extractions";
import { isEnquiryExtractionPending } from "@/features/enquiry/model/enquiry-extraction.types";
import { enquiryItemComboboxGroups } from "@/features/enquiry/lib/enquiry-item-combobox";
import { enquiryDetailQueryKey } from "@/features/enquiry/lib/enquiry-query-cache";
import {
  ENQUIRY_DETAIL_ACTIVITY_ID_PARAM,
  enquiryDetailTabQuery,
  type EnquiryDetailTab,
  parseEnquiryDetailActivityId,
  parseEnquiryDetailTab,
} from "@/features/enquiry/model/enquiry-detail-tab";
import { enquiryMediaDisplayLabel } from "@/features/enquiry/model/resolve-enquiry-media-url";
import {
  enquiryDetailToFormValues,
  enquiryDetailToSubmitRequest,
  enquiryFormLinesWithPostedManualIds,
  enquiryFormToAddItemCreates,
  enquiryFormToCreateRequest,
  enquiryFormToSubmitRequest,
  enquiryFormToUpdateRequest,
  enquiryLineIsNewManualItemMaster,
  enquiryItemsToFormLines,
} from "@/features/enquiry/model/enquiry-form-mappers";
import { validateEnquiryRequirementsFile } from "@/features/enquiry/model/validate-enquiry-requirements-file";
import {
  defaultSalesExecutiveIdForAuthUser,
  ENQUIRY_FORM_DEFAULTS,
  ENQUIRY_DUPLICATE_ITEM_MESSAGE,
  enquirySubmitFormSchema,
  isValidEnquiryPartyValue,
  parseCatalogItemKey,
  parseEnquiryPartyValue,
  toCatalogItemKey,
  type EnquiryFormValues,
} from "@/features/enquiry/model/enquiry-form.schema";
import type { EnquiryItem } from "@/features/enquiry/model/enquiry.types";
import { duplicateDocumentLineItemMessage } from "@/lib/document-line-uniqueness";
import {
  formatEnquiryNumberForDisplay,
  formatEnquiryStatus,
  isEnquiryDraftStatus,
  isEnquirySubmittedStatus,
} from "@/features/enquiry/model/format-enquiry-status";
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
import { isActiveLeadOrMock } from "@/lib/masters/master-record-status";
import { createItem } from "@/features/item/api/create-item";
import { updateItemById } from "@/features/item/api/update-item";
import { ItemDialog } from "@/features/item/components/item-dialog";
import { useStockWriteItemsCatalog } from "@/features/item/hooks/use-stock-write-items-catalog";
import {
  ITEM_FORM_DEFAULTS,
  type ItemFormValues,
} from "@/features/item/model/item-form.schema";
import {
  itemToFormValues,
  toItemCreateRequest,
  toItemUpdateRequest,
} from "@/features/item/model/item-form-mappers";
import type { Item } from "@/features/item/model/item.types";
import { createTempItem } from "@/features/temp-item/api/create-temp-item";
import { updateTempItemById } from "@/features/temp-item/api/update-temp-item";
import { MockDialog } from "@/features/temp-item/components/mock-dialog";
import { useTempItemsList } from "@/features/temp-item/hooks/use-temp-items-list";
import { mockToItemFormValues } from "@/features/temp-item/model/mock-to-item-form";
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
import { useUsersList } from "@/features/users/hooks/use-users-list";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { invalidateEnquiryListAndDetail } from "@/features/enquiry/lib/enquiry-query-cache";
import { createQueryKey } from "@/lib/query/query-keys";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import {
  CRM_ENQUIRIES_ROUTE,
  ENQUIRY_NEW_DRAFT_SESSION_QUERY,
  crmEnquiryDetailRoute,
} from "@/lib/routes/master-routes";

export type CreateEnquiryPageClientProps = {
  enquiryId?: string;
};

export function CreateEnquiryPageClient({
  enquiryId: enquiryIdFromRoute,
}: CreateEnquiryPageClientProps = {}) {
  const { user: authUser } = useAuth();
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = parseEnquiryDetailTab(searchParams.get("tab"));
  const activityFocusId = parseEnquiryDetailActivityId(
    searchParams.get(ENQUIRY_DETAIL_ACTIVITY_ID_PARAM)
  );
  const queryClient = useQueryClient();
  const formRef = React.useRef<CreateEnquiryScreenHandle>(null);
  const newDraftSessionParam = searchParams.get(
    ENQUIRY_NEW_DRAFT_SESSION_QUERY
  );
  const [newEnquiryMountNonce] = React.useState(() => crypto.randomUUID());
  /** Set only while creating on `/new` before the router moves to `/{id}`. */
  const [pendingEnquiryId, setPendingEnquiryId] = React.useState<string | null>(
    null
  );
  const activeEnquiryId = enquiryIdFromRoute ?? pendingEnquiryId;
  const [isDirty, setIsDirty] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [editCustomer, setEditCustomer] = React.useState<Customer | null>(null);
  const [editLead, setEditLead] = React.useState<Lead | null>(null);
  const [createLeadOpen, setCreateLeadOpen] = React.useState(false);
  const [convertCustomerOpen, setConvertCustomerOpen] = React.useState(false);
  const [convertSourceLead, setConvertSourceLead] = React.useState<Lead | null>(
    null
  );
  const [requirementsFileName, setRequirementsFileName] = React.useState<
    string | null
  >(null);
  const [requirementsUploadPending, setRequirementsUploadPending] =
    React.useState(false);
  const [mockCreateOpen, setMockCreateOpen] = React.useState(false);
  const [mockCreateLineIndex, setMockCreateLineIndex] = React.useState<
    number | null
  >(null);
  const [editCatalogItem, setEditCatalogItem] = React.useState<Item | null>(
    null
  );
  const [editLineMock, setEditLineMock] = React.useState<TempItem | null>(null);
  const [lineItemEditLineIndex, setLineItemEditLineIndex] = React.useState<
    number | null
  >(null);
  const [convertMockToItemOpen, setConvertMockToItemOpen] =
    React.useState(false);
  const [convertSourceLineMock, setConvertSourceLineMock] =
    React.useState<TempItem | null>(null);
  const [convertLineIndex, setConvertLineIndex] = React.useState<number | null>(
    null
  );
  const [cancelEnquiryDialogOpen, setCancelEnquiryDialogOpen] =
    React.useState(false);
  const [recordAction, setRecordAction] =
    React.useState<SalesOrderRecordAction | null>(null);
  const [submitConfirmOpen, setSubmitConfirmOpen] = React.useState(false);
  const [isMarkingEnquiryStatus, setIsMarkingEnquiryStatus] =
    React.useState(false);

  const enquiryQuery = useEnquiry(
    enquiryIdFromRoute ?? "",
    queriesEnabled && Boolean(enquiryIdFromRoute)
  );
  const enquiryDetail =
    enquiryIdFromRoute && enquiryQuery.data?.id === enquiryIdFromRoute
      ? enquiryQuery.data
      : undefined;

  const linkedQuotationQuery = useQuotationForEnquiry(
    enquiryIdFromRoute ?? "",
    queriesEnabled &&
      Boolean(enquiryIdFromRoute) &&
      isEnquirySubmittedStatus(enquiryDetail?.status)
  );

  const referenceQuickLinksQuery = useReferenceQuickLinks(
    enquiryDetail?.referenceId,
    {
      currentStage: "enquiry",
      enquiryId: enquiryDetail?.id ?? enquiryIdFromRoute,
      quotationId: linkedQuotationQuery.data?.id,
      enquiryNumber: enquiryDetail?.enquiryNumber,
      quotationNumber: linkedQuotationQuery.data?.quotationNumber,
    },
    queriesEnabled &&
      Boolean(enquiryDetail?.referenceId) &&
      isEnquirySubmittedStatus(enquiryDetail?.status)
  );
  const quickLinks = referenceQuickLinksQuery.data ?? [];

  React.useEffect(() => {
    const files = enquiryDetail?.mediaFiles ?? [];
    if (files.length === 0) return;
    const first = files[0];
    if (!first?.url.trim()) return;
    setRequirementsFileName((current) => {
      if (current?.trim()) return current;
      return enquiryMediaDisplayLabel(first, 0);
    });
  }, [enquiryDetail?.mediaFiles]);

  const resetNewEnquiryClientState = React.useCallback(() => {
    setPendingEnquiryId(null);
    setIsDirty(false);
    setRequirementsFileName(null);
    setEditCustomer(null);
    setEditLead(null);
    setCreateLeadOpen(false);
    setConvertCustomerOpen(false);
    setConvertSourceLead(null);
    setRequirementsUploadPending(false);
    setMockCreateOpen(false);
    setMockCreateLineIndex(null);
    setEditCatalogItem(null);
    setEditLineMock(null);
    setLineItemEditLineIndex(null);
    setConvertMockToItemOpen(false);
    setConvertSourceLineMock(null);
    setConvertLineIndex(null);
    setCancelEnquiryDialogOpen(false);
    setSubmitConfirmOpen(false);
  }, []);

  const newEnquiryFormInstanceKey = React.useMemo(() => {
    if (enquiryIdFromRoute) return enquiryIdFromRoute;
    if (newDraftSessionParam?.trim())
      return `new-${newDraftSessionParam.trim()}`;
    return `new-${newEnquiryMountNonce}`;
  }, [enquiryIdFromRoute, newDraftSessionParam, newEnquiryMountNonce]);

  React.useEffect(() => {
    if (enquiryIdFromRoute) return;
    resetNewEnquiryClientState();
  }, [
    enquiryIdFromRoute,
    newEnquiryFormInstanceKey,
    resetNewEnquiryClientState,
  ]);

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
    limit: 100,
    offset: 0,
    status: "active",
    enabled: queriesEnabled,
  });

  const itemsCatalog = useStockWriteItemsCatalog(queriesEnabled);
  const tempItemsQuery = useTempItemsList({
    limit: 100,
    offset: 0,
    converted: false,
    enabled: queriesEnabled,
  });

  const partyOptions = React.useMemo((): EnquiryPartyOption[] => {
    const customers =
      customersQuery.data?.items
        .filter(
          (row) => parseMasterActiveDisabledStatus(row.status) === "active"
        )
        .map((row) => ({
          value: `customer:${row.id}`,
          label: row.name,
          mobile: row.phone,
          typeLabel: "Customer" as const,
        })) ?? [];
    const leads =
      leadsQuery.data?.items
        .filter((row) => isActiveLeadOrMock(row.status))
        .map((row) => ({
          value: `lead:${row.id}`,
          label: row.name,
          mobile: row.phone,
          typeLabel: "Lead" as const,
        })) ?? [];
    return [...customers, ...leads];
  }, [customersQuery.data?.items, leadsQuery.data?.items]);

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

  const itemGroups = React.useMemo(
    () =>
      enquiryItemComboboxGroups(
        itemsCatalog.items,
        tempItemsQuery.data?.items ?? []
      ),
    [itemsCatalog.items, tempItemsQuery.data?.items]
  );

  const defaultFormValues = React.useMemo((): EnquiryFormValues | undefined => {
    if (enquiryDetail) {
      return enquiryDetailToFormValues(enquiryDetail);
    }
    if (enquiryIdFromRoute) {
      return undefined;
    }
    return {
      ...ENQUIRY_FORM_DEFAULTS,
      salesExecutiveId: authUser?.id ?? "",
    };
  }, [authUser?.id, enquiryDetail, enquiryIdFromRoute]);

  React.useEffect(() => {
    if (enquiryIdFromRoute || pendingEnquiryId) return;
    if (!usersQuery.isSuccess) return;

    const form = formRef.current?.form;
    if (!form) return;

    const preferred = defaultSalesExecutiveIdForAuthUser(
      authUser?.id,
      executiveOptions
    );
    const current = form.getValues("salesExecutiveId").trim();

    if (current === "" && preferred) {
      form.setValue("salesExecutiveId", preferred, { shouldDirty: false });
      return;
    }

    if (
      current !== "" &&
      authUser?.id &&
      current === authUser.id &&
      preferred === "" &&
      executiveOptions.length > 0
    ) {
      form.setValue("salesExecutiveId", "", { shouldDirty: false });
    }
  }, [
    authUser?.id,
    enquiryIdFromRoute,
    executiveOptions,
    pendingEnquiryId,
    usersQuery.isSuccess,
  ]);

  const readOnly =
    Boolean(enquiryDetail) && !isEnquiryDraftStatus(enquiryDetail?.status);

  const navigationBlocked = isDocumentNavigationBlocked({
    editable: !readOnly,
    hasPersistedId: Boolean(activeEnquiryId),
    isDirty,
  });
  const { confirmNavigation } = useUnsavedChangesGuard(navigationBlocked);

  const headerPending =
    isSaving ||
    isSubmitting ||
    requirementsUploadPending ||
    (Boolean(enquiryIdFromRoute) && !enquiryDetail && enquiryQuery.isLoading);

  const headerTitle = React.useMemo(() => {
    const unsaved = !activeEnquiryId || isDirty;
    const status = enquiryDetail?.status;
    const isDraft =
      status == null || status === "" || isEnquiryDraftStatus(status);
    const workflowLabel = status ? formatEnquiryStatus(status) : null;
    const cancelReason = enquiryDetail?.reason ?? null;
    return (
      <DocumentHeaderStatusBadges>
        {activeEnquiryId && status && workflowLabel && workflowLabel !== "—" ? (
          <EnquiryStatusBadge status={status} reason={cancelReason} />
        ) : null}
        {isDraft ? (
          unsaved ? (
            <StatusBadge status="Not saved" tone="warning" compact />
          ) : activeEnquiryId ? (
            <StatusBadge status="Saved" tone="success" compact />
          ) : null
        ) : isEnquirySubmittedStatus(status) ? (
          <StatusBadge status="Saved" tone="success" compact />
        ) : null}
      </DocumentHeaderStatusBadges>
    );
  }, [activeEnquiryId, enquiryDetail?.reason, enquiryDetail?.status, isDirty]);

  const breadcrumbLastLabel = React.useMemo(() => {
    const number = enquiryDetail?.enquiryNumber;
    if (!number) return undefined;
    const label = formatEnquiryNumberForDisplay(number);
    return label === "—" ? undefined : label;
  }, [enquiryDetail?.enquiryNumber]);

  const invalidateEnquiry = React.useCallback(
    async (id?: string) => {
      await invalidateEnquiryListAndDetail(queryClient, id);
    },
    [queryClient]
  );

  const extractionsQuery = useEnquiryExtractions({
    enquiryId: activeEnquiryId ?? undefined,
    enabled: queriesEnabled && Boolean(activeEnquiryId),
  });
  const retryExtractionMutation = useRetryEnquiryExtraction(
    activeEnquiryId ?? undefined
  );
  const hadPendingExtractionRef = React.useRef(false);

  React.useEffect(() => {
    const items = extractionsQuery.data ?? [];
    const hasPending = items.some((item) =>
      isEnquiryExtractionPending(item.status)
    );
    if (hadPendingExtractionRef.current && !hasPending && activeEnquiryId) {
      const hasCompleted = items.some((item) => item.status === "completed");
      void (async () => {
        await invalidateEnquiry(activeEnquiryId);
        if (hasCompleted) {
          const detail = await queryClient.fetchQuery({
            queryKey: enquiryDetailQueryKey(activeEnquiryId),
            queryFn: () => getEnquiryById(activeEnquiryId),
          });
          formRef.current?.resetForm(enquiryDetailToFormValues(detail));
          setIsDirty(false);
          toast.success("Requirements extracted");
        }
      })();
    }
    hadPendingExtractionRef.current = hasPending;
  }, [activeEnquiryId, extractionsQuery.data, invalidateEnquiry, queryClient]);

  const invalidateCustomers = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("customers", "list"),
    });
  }, [queryClient]);

  const invalidateLeads = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("leads", "list"),
    });
  }, [queryClient]);

  const invalidateTempItems = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("temp-items", "list"),
    });
  }, [queryClient]);

  const invalidateItemsCatalog = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("items", "list"),
    });
    await Promise.all([
      itemsCatalog.activeQuery.refetch(),
      itemsCatalog.disabledQuery.refetch(),
    ]);
  }, [itemsCatalog.activeQuery, itemsCatalog.disabledQuery, queryClient]);

  const syncPartyFieldsFromMaster = React.useCallback(
    (phone: string, typeLabel: "Customer" | "Lead") => {
      formRef.current?.form.setValue("mobile", phone, { shouldDirty: true });
      formRef.current?.form.setValue("partyTypeLabel", typeLabel, {
        shouldDirty: true,
      });
    },
    []
  );

  const selectParty = React.useCallback((party: EnquiryPartyOption) => {
    const form = formRef.current?.form;
    if (!form) return;
    form.setValue("partyValue", party.value, { shouldDirty: true });
    form.setValue("mobile", party.mobile, { shouldDirty: true });
    form.setValue("partyTypeLabel", party.typeLabel, { shouldDirty: true });
  }, []);

  const onEditLineItem = React.useCallback(
    (lineIndex: number) => {
      const lines = formRef.current?.getValues().lines ?? [];
      const catalogKey = lines[lineIndex]?.catalogItemKey?.trim() ?? "";
      const { kind, id } = parseCatalogItemKey(catalogKey);
      if (!kind || !id) {
        toast.error("Select an item or mock first");
        return;
      }
      setLineItemEditLineIndex(lineIndex);
      if (kind === "item") {
        const item = itemsCatalog.items.find((row) => row.id === id) ?? null;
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
        tempItemsQuery.data?.items.find((row) => row.id === id) ?? null;
      if (!mock) {
        toast.error("Could not load mock", {
          description: "Try refreshing the page or re-select the line item.",
        });
        return;
      }
      setEditLineMock(mock);
    },
    [itemsCatalog.items, tempItemsQuery.data?.items]
  );

  const editCatalogItemFormDefaults = React.useMemo((): ItemFormValues => {
    if (!editCatalogItem) return ITEM_FORM_DEFAULTS;
    return itemToFormValues(editCatalogItem);
  }, [editCatalogItem]);

  const editLineMockFormDefaults = React.useMemo((): TempItemFormValues => {
    if (!editLineMock) return TEMP_ITEM_FORM_DEFAULTS;
    return tempItemToFormValues(editLineMock);
  }, [editLineMock]);

  const onEditParty = React.useCallback(() => {
    const partyValue = formRef.current?.getValues().partyValue ?? "";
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
  }, [customersQuery.data?.items, leadsQuery.data?.items]);

  const setEnquiryTab = React.useCallback(
    (tab: EnquiryDetailTab) => {
      router.replace(
        `${pathname}${enquiryDetailTabQuery(tab, {
          draft: enquiryIdFromRoute ? null : newDraftSessionParam,
        })}`,
        {
          scroll: false,
        }
      );
    },
    [enquiryIdFromRoute, newDraftSessionParam, pathname, router]
  );

  React.useEffect(() => {
    if (!activityFocusId || activeTab === "activity") {
      return;
    }
    router.replace(
      `${pathname}${enquiryDetailTabQuery("activity", { activityId: activityFocusId })}`,
      { scroll: false }
    );
  }, [activeTab, activityFocusId, pathname, router]);

  const clearActivityFocusFromUrl = React.useCallback(() => {
    if (!activityFocusId) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete(ENQUIRY_DETAIL_ACTIVITY_ID_PARAM);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [activityFocusId, pathname, router, searchParams]);

  const persistSave = React.useCallback(
    async (
      values: EnquiryFormValues,
      options?: { navigateTab?: EnquiryDetailTab; skipFormReset?: boolean }
    ) => {
      if (!isValidEnquiryPartyValue(values.partyValue)) {
        toast.error("Select customer or lead");
        throw new Error("party");
      }
      if (!values.salesExecutiveId.trim()) {
        toast.error("Sales executive is required");
        throw new Error("sales_executive");
      }
      const duplicateMessage = duplicateDocumentLineItemMessage(
        values.lines.map((line) => line.catalogItemKey ?? ""),
        ENQUIRY_DUPLICATE_ITEM_MESSAGE
      );
      if (duplicateMessage) {
        toast.error(duplicateMessage);
        throw new Error("duplicate_item");
      }

      let saveEnquiryId = enquiryIdFromRoute ?? pendingEnquiryId;
      let existingItemsForPatch: EnquiryItem[] = [];

      if (!saveEnquiryId) {
        const created = await createEnquiry(enquiryFormToCreateRequest(values));
        saveEnquiryId = created.id;
        setPendingEnquiryId(created.id);
        existingItemsForPatch = created.items ?? [];
        if (!enquiryIdFromRoute) {
          const tab = options?.navigateTab ?? activeTab;
          router.replace(
            `${crmEnquiryDetailRoute(created.id)}${enquiryDetailTabQuery(tab)}`,
            { scroll: false }
          );
        }
      } else {
        const current = await getEnquiryById(saveEnquiryId);
        existingItemsForPatch = current.items.filter((item) => !item.isDeleted);
      }

      const manualPostBodies = enquiryFormToAddItemCreates(values);
      const postedManual: { clientKey: string; serverLineId: string }[] = [];
      let manualPostIndex = 0;
      for (const line of values.lines) {
        if (!enquiryLineIsNewManualItemMaster(line)) continue;
        const itemBody = manualPostBodies[manualPostIndex];
        manualPostIndex += 1;
        if (!itemBody) continue;
        const createdItem = await addEnquiryItemById(saveEnquiryId, itemBody);
        existingItemsForPatch = [...existingItemsForPatch, createdItem];
        postedManual.push({
          clientKey: line.clientKey,
          serverLineId: createdItem.id,
        });
      }

      const linesForPatch = enquiryFormLinesWithPostedManualIds(
        values.lines,
        postedManual
      );

      await updateEnquiryById(
        saveEnquiryId,
        enquiryFormToUpdateRequest(
          { ...values, lines: linesForPatch },
          { existingItems: existingItemsForPatch }
        )
      );
      const detail = await queryClient.fetchQuery({
        queryKey: enquiryDetailQueryKey(saveEnquiryId),
        queryFn: () => getEnquiryById(saveEnquiryId),
      });
      await invalidateEnquiryListAndDetail(queryClient, saveEnquiryId, {
        activityReferenceId: detail.referenceId,
      });
      if (!options?.skipFormReset) {
        formRef.current?.resetForm(enquiryDetailToFormValues(detail));
      }
      return { detail, savedLines: linesForPatch };
    },
    [
      activeTab,
      enquiryDetail,
      enquiryIdFromRoute,
      invalidateEnquiry,
      pendingEnquiryId,
      queryClient,
      router,
    ]
  );

  const onSave = React.useCallback(async () => {
    const values = formRef.current?.getValues();
    if (!values) return;
    setIsSaving(true);
    try {
      await persistSave(values);
      toast.success("Enquiry saved");
      setIsDirty(false);
    } catch (error) {
      if (error instanceof Error && error.message === "party") return;
      if (error instanceof Error && error.message === "sales_executive") return;
      if (error instanceof Error && error.message === "duplicate_item") return;
      toast.error("Could not save enquiry", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setIsSaving(false);
    }
  }, [persistSave]);

  const onRequestSubmitEnquiry = React.useCallback(() => {
    if (isSubmitting) return;
    const values = formRef.current?.getValues();
    if (!values) return;
    const parsed = enquirySubmitFormSchema.safeParse(values);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Fix the form before submitting";
      toast.error(message);
      return;
    }
    setSubmitConfirmOpen(true);
  }, [isSubmitting]);

  const confirmSubmitEnquiry = React.useCallback(async () => {
    if (isSubmitting) return;
    const values = formRef.current?.getValues();
    if (!values) return;
    const parsed = enquirySubmitFormSchema.safeParse(values);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Fix the form before submitting";
      toast.error(message);
      setSubmitConfirmOpen(false);
      return;
    }

    setIsSubmitting(true);
    try {
      const { detail: saved, savedLines } = await persistSave(parsed.data, {
        skipFormReset: true,
      });
      const id = saved.id;
      setIsDirty(false);

      let submitBody = enquiryFormToSubmitRequest({
        ...parsed.data,
        lines: savedLines,
      });
      if (submitBody.items.length === 0) {
        submitBody = enquiryDetailToSubmitRequest(saved);
      }
      if (submitBody.items.length === 0) {
        toast.error("Add at least one item with quantity before submitting");
        setSubmitConfirmOpen(false);
        return;
      }

      const submitResult = await submitEnquiryById(id, submitBody);
      await invalidateEnquiryListAndDetail(queryClient, id, {
        activityReferenceId: saved.referenceId,
      });
      const { quotationId } = submitResult;
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("quotations", "list"),
      });
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("quotations", "detail", quotationId),
      });
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("quotations", "by-enquiry", id),
      });
      await enquiryQuery.refetch();

      setSubmitConfirmOpen(false);
      toast.success("Submitted to quotation");
      router.push(quotationRouteAfterEnquirySubmit(quotationId));
    } catch (error) {
      toast.error("Could not submit enquiry", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    enquiryQuery,
    invalidateEnquiry,
    isSubmitting,
    persistSave,
    queryClient,
    router,
  ]);

  const submitToQuotationConfirmation = (
    <ConfirmationDialog
      open={submitConfirmOpen}
      onOpenChange={(open) => {
        if (!isSubmitting) setSubmitConfirmOpen(open);
      }}
      title="Submit enquiry to quotation?"
      description={
        breadcrumbLastLabel
          ? `${breadcrumbLastLabel} will be submitted. A draft sales quotation will be created and this enquiry can no longer be edited.`
          : "This enquiry will be submitted. A draft sales quotation will be created and the enquiry can no longer be edited."
      }
      confirmLabel="Submit to quotation"
      confirmVariant="saveSubmit"
      busy={isSubmitting}
      onConfirm={() => void confirmSubmitEnquiry()}
    />
  );

  const onBack = React.useCallback(() => {
    confirmNavigation(() => router.push(CRM_ENQUIRIES_ROUTE));
  }, [confirmNavigation, router]);

  const showDraftActions =
    Boolean(enquiryIdFromRoute ?? pendingEnquiryId) &&
    (!enquiryDetail || isEnquiryDraftStatus(enquiryDetail.status));
  const enquiryReferenceId = enquiryDetail?.referenceId?.trim() || null;
  const openEnquiryFinance = (action: "payment" | "expense") => {
    if (!enquiryReferenceId) {
      toast.error(
        action === "payment"
          ? "Save this enquiry before recording a payment."
          : "Save this enquiry before recording an expense."
      );
      return;
    }
    setRecordAction(action);
    setEnquiryTab("ledgers");
  };

  const handleMarkEnquiryCancelled = React.useCallback(
    async (reasonCode: string) => {
      if (!enquiryIdFromRoute) return;
      setIsMarkingEnquiryStatus(true);
      try {
        await markEnquiryCancelledById(enquiryIdFromRoute, reasonCode);
        await invalidateEnquiry(enquiryIdFromRoute);
        toast.success("Enquiry cancelled");
        router.push(CRM_ENQUIRIES_ROUTE);
      } catch (error) {
        toast.error("Could not cancel enquiry", {
          description: userFacingApiMessage(error),
        });
      } finally {
        setIsMarkingEnquiryStatus(false);
        setCancelEnquiryDialogOpen(false);
      }
    },
    [enquiryIdFromRoute, invalidateEnquiry, router]
  );

  const onBeforeRequirementsUpload = React.useCallback(() => {
    const uploadEnquiryId = enquiryIdFromRoute ?? pendingEnquiryId;
    if (!uploadEnquiryId || isDirty) {
      toast.error("Save as draft first", {
        description:
          "Save the enquiry as a draft before uploading a requirements file.",
      });
      return false;
    }
    return true;
  }, [enquiryIdFromRoute, isDirty, pendingEnquiryId]);

  const onRequirementsFileSelected = React.useCallback(
    async (file: File) => {
      if (!onBeforeRequirementsUpload()) return;
      const uploadEnquiryId = enquiryIdFromRoute ?? pendingEnquiryId;
      if (!uploadEnquiryId) return;

      const fileCheck = await validateEnquiryRequirementsFile(file);
      if (!fileCheck.ok) {
        toast.error(fileCheck.title, { description: fileCheck.description });
        return;
      }

      setRequirementsFileName(file.name);
      setRequirementsUploadPending(true);
      const readingToastId = toast.loading("Reading requirements…");
      try {
        if (activeTab !== "requirements") {
          setEnquiryTab("requirements");
        }

        const result = await uploadEnquiryRequirements(uploadEnquiryId, file);
        await Promise.all([
          invalidateEnquiry(uploadEnquiryId),
          queryClient.invalidateQueries({
            queryKey: enquiryExtractionsQueryKey(uploadEnquiryId),
          }),
        ]);
        const detail = await queryClient.fetchQuery({
          queryKey: enquiryDetailQueryKey(uploadEnquiryId),
          queryFn: () => getEnquiryById(uploadEnquiryId),
        });

        toast.dismiss(readingToastId);
        if (result.timedOut) {
          formRef.current?.resetForm(enquiryDetailToFormValues(detail));
          setIsDirty(false);
          toast.warning("Extraction still running", {
            description:
              "Items will appear automatically when extraction completes.",
          });
        } else if (result.items.length === 0) {
          formRef.current?.resetForm(enquiryDetailToFormValues(detail));
          setIsDirty(false);
          toast.message("Requirements queued", {
            description:
              "Items will appear automatically when extraction completes.",
          });
        } else {
          const lines = enquiryItemsToFormLines(result.items);
          formRef.current?.replaceLines(lines);
          setIsDirty(true);
          const activeCount = result.items.filter(
            (item) => !item.isDeleted
          ).length;
          const parts: string[] = [];
          if (activeCount > 0) {
            parts.push(`${activeCount} item line(s) added`);
          }
          toast.success("Requirements applied", {
            description:
              parts.length > 0
                ? parts.join(" · ")
                : "Review the lines before submitting.",
          });
        }
      } catch (error) {
        toast.dismiss(readingToastId);
        if (error instanceof Error && error.message === "party") return;
        if (error instanceof Error && error.message === "sales_executive")
          return;
        if (error instanceof Error && error.message === "duplicate_item")
          return;
        toast.error("Could not read requirements file", {
          description: userFacingApiMessage(error),
        });
      } finally {
        setRequirementsUploadPending(false);
      }
    },
    [
      activeTab,
      enquiryIdFromRoute,
      invalidateEnquiry,
      onBeforeRequirementsUpload,
      pendingEnquiryId,
      queryClient,
      setEnquiryTab,
    ]
  );

  const headerActions = (
    <>
      {showDraftActions || enquiryReferenceId ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={headerPending || isMarkingEnquiryStatus}
                className="gap-1.5"
              />
            }
          >
            Actions
            <ChevronDown className="size-4 opacity-50" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => openEnquiryFinance("payment")}>
                Record Payment
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => openEnquiryFinance("expense")}>
                Record Expense
              </DropdownMenuItem>
              {showDraftActions ? (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setCancelEnquiryDialogOpen(true)}
                >
                  Cancel enquiry
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={headerPending || isMarkingEnquiryStatus}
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
            disabled={headerPending || (Boolean(activeEnquiryId) && !isDirty)}
            onClick={onSave}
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
            variant="saveSubmit"
            size="sm"
            disabled={headerPending || isSaving || isSubmitting}
            onClick={onRequestSubmitEnquiry}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Submitting…
              </>
            ) : (
              <>
                <span className="sm:hidden">Submit</span>
                <span className="hidden sm:inline">Submit to Quotation</span>
              </>
            )}
          </Button>
        </>
      ) : null}
    </>
  );

  if (enquiryIdFromRoute && enquiryQuery.isError && !enquiryDetail) {
    return (
      <>
        <DashboardChrome title={headerTitle} actions={headerActions} />
        <ErrorState
          title="Enquiry unavailable"
          description={userFacingApiMessage(enquiryQuery.error)}
        >
          <Button type="button" variant="outline" size="sm" onClick={onBack}>
            Back
          </Button>
        </ErrorState>
        {submitToQuotationConfirmation}
      </>
    );
  }

  if (enquiryIdFromRoute && !enquiryDetail && enquiryQuery.isLoading) {
    return (
      <>
        <DashboardChrome
          title={headerTitle}
          actions={headerActions}
          breadcrumbLastLabel={breadcrumbLastLabel}
        />
        <div className="text-muted-foreground flex items-center justify-center p-12 text-sm">
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
          Loading enquiry…
        </div>
        {submitToQuotationConfirmation}
      </>
    );
  }

  return (
    <>
      <DashboardChrome
        title={headerTitle}
        actions={headerActions}
        breadcrumbLastLabel={breadcrumbLastLabel}
      />
      <CreateEnquiryScreen
        key={newEnquiryFormInstanceKey}
        ref={formRef}
        activeTab={activeTab}
        onTabChange={setEnquiryTab}
        readOnly={readOnly}
        quickLinks={quickLinks}
        enquiryStatus={enquiryDetail?.status}
        enquiryDetail={enquiryDetail ?? null}
        defaultValues={defaultFormValues}
        partyOptions={partyOptions}
        partyOptionsLoading={customersQuery.isLoading || leadsQuery.isLoading}
        executiveOptions={executiveOptions}
        executivesLoading={usersQuery.isLoading}
        itemComboboxGroups={itemGroups}
        itemsCatalogLoading={itemsCatalog.isLoading || tempItemsQuery.isLoading}
        onDirtyChange={setIsDirty}
        onEditParty={readOnly ? undefined : onEditParty}
        onNewLead={readOnly ? undefined : () => setCreateLeadOpen(true)}
        requirementMediaFiles={enquiryDetail?.mediaFiles ?? []}
        extractions={extractionsQuery.data ?? []}
        retryingExtractionId={
          retryExtractionMutation.isPending
            ? (retryExtractionMutation.variables ?? null)
            : null
        }
        onRetryExtraction={(extractionId) => {
          retryExtractionMutation.mutate(extractionId);
        }}
        requirementsPendingPreviewName={requirementsFileName}
        requirementsUploadPending={requirementsUploadPending}
        onBeforeRequirementsUpload={
          readOnly ? undefined : onBeforeRequirementsUpload
        }
        onRequirementsFileSelected={
          readOnly ? undefined : onRequirementsFileSelected
        }
        onCreateMock={
          readOnly
            ? undefined
            : (lineIndex) => {
                setMockCreateLineIndex(lineIndex);
                setMockCreateOpen(true);
              }
        }
        onEditLineItem={readOnly ? undefined : onEditLineItem}
        activityReferenceId={enquiryDetail?.referenceId ?? null}
        activityDocumentNumber={
          enquiryDetail?.enquiryNumber
            ? formatEnquiryNumberForDisplay(enquiryDetail.enquiryNumber)
            : null
        }
        activityStageLabel="Enquiry"
        activityQueriesEnabled={Boolean(enquiryDetail?.referenceId)}
        activityFocusId={activityFocusId}
        onActivityFocusHandled={clearActivityFocusFromUrl}
        ledgersContent={
          <SalesOrderLedgersTab
            key={recordAction ?? "ledgers"}
            referenceId={enquiryReferenceId}
            partyName={
              enquiryDetail?.customerName ?? enquiryDetail?.leadName ?? null
            }
            documentLabel="Enquiry"
            stageId={enquiryDetail?.enquiryNumber ?? null}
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
        }
      />
      <MockDialog
        open={mockCreateOpen}
        onOpenChange={(open) => {
          setMockCreateOpen(open);
          if (!open) setMockCreateLineIndex(null);
        }}
        mode="create"
        onSubmitForm={async (values) => {
          try {
            const created = await createTempItem(
              toTempItemCreateRequest(values)
            );
            await invalidateTempItems();
            await tempItemsQuery.refetch();
            if (mockCreateLineIndex != null) {
              formRef.current?.selectLineCatalogItem(
                mockCreateLineIndex,
                toCatalogItemKey("temp", created.id)
              );
            }
            setMockCreateOpen(false);
            setMockCreateLineIndex(null);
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
            if (!open) {
              setEditCatalogItem(null);
              setLineItemEditLineIndex(null);
            }
          }}
          mode="edit"
          defaultValues={editCatalogItemFormDefaults}
          onSubmitForm={async (values) => {
            try {
              await updateItemById(
                editCatalogItem.id,
                toItemUpdateRequest(values)
              );
              await invalidateItemsCatalog();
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
                  setConvertLineIndex(lineItemEditLineIndex);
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
              await invalidateTempItems();
              await tempItemsQuery.refetch();
              setEditLineMock(null);
              setLineItemEditLineIndex(null);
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
          if (!open) {
            setConvertSourceLineMock(null);
            setConvertLineIndex(null);
          }
        }}
        mode="create"
        createTitle="Create item from mock"
        submitCreateLabel="Create item"
        defaultValues={
          convertSourceLineMock
            ? mockToItemFormValues(convertSourceLineMock)
            : ITEM_FORM_DEFAULTS
        }
        onSubmitForm={async (values: ItemFormValues) => {
          if (!convertSourceLineMock) return;
          try {
            const created = await createItem(toItemCreateRequest(values));
            await Promise.all([
              invalidateTempItems(),
              invalidateItemsCatalog(),
              tempItemsQuery.refetch(),
            ]);
            if (convertLineIndex != null) {
              formRef.current?.selectLineCatalogItem(
                convertLineIndex,
                toCatalogItemKey("item", created.id)
              );
            }
            setConvertSourceLineMock(null);
            setConvertLineIndex(null);
            setLineItemEditLineIndex(null);
            toast.success("Item created");
          } catch (error) {
            toast.error("Could not create item", {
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
              syncPartyFieldsFromMaster(updated.phone, "Customer");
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
              syncPartyFieldsFromMaster(updated.phone, "Lead");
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
            toast.success("Customer created");
          } catch (error) {
            toast.error("Could not create customer", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      <EnquiryCancelDialog
        open={cancelEnquiryDialogOpen}
        onOpenChange={setCancelEnquiryDialogOpen}
        enquiryLabel={breadcrumbLastLabel}
        busy={isMarkingEnquiryStatus}
        onConfirm={handleMarkEnquiryCancelled}
      />
      {submitToQuotationConfirmation}
    </>
  );
}
