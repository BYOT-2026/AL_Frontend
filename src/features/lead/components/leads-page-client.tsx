"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { createCustomer } from "@/features/customer/api/create-customer";
import { CustomerDialog } from "@/features/customer/components/customer-dialog";
import {
  CUSTOMER_FORM_DEFAULTS,
  type CustomerFormValues,
} from "@/features/customer/model/customer-form.schema";
import { toCustomerCreateRequest } from "@/features/customer/model/customer-form-mappers";
import { createLead } from "@/features/lead/api/create-lead";
import { updateLeadById } from "@/features/lead/api/update-lead";
import { leadToCustomerFormValues } from "@/features/lead/model/lead-to-customer-form";
import { LeadDialog } from "@/features/lead/components/lead-dialog";
import { LeadsScreen } from "@/features/lead/components/leads-screen";
import { useLeadsList } from "@/features/lead/hooks/use-leads-list";
import {
  leadToFormValues,
  toLeadCreateRequest,
  toLeadUpdateRequest,
} from "@/features/lead/model/lead-form-mappers";
import {
  leadsListApiConverted,
  leadsListOffset,
  leadsListUrlPatch,
  parseLeadsListUrl,
  type LeadsListViewFilter,
} from "@/features/lead/model/leads-list-url";
import type { Lead } from "@/features/lead/model/lead.types";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";
import { isActiveLeadOrMock } from "@/lib/masters/master-record-status";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 350;

export function LeadsPageClient() {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const urlState = React.useMemo(
    () => parseLeadsListUrl(searchParams),
    [searchParams]
  );
  const offset = leadsListOffset(urlState.page, PAGE_SIZE);

  const [searchInput, setSearchInput] = React.useState(urlState.q);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editLead, setEditLead] = React.useState<Lead | null>(null);
  const [leadDialogMode, setLeadDialogMode] = React.useState<"edit" | "view">(
    "edit"
  );
  const [convertCustomerOpen, setConvertCustomerOpen] = React.useState(false);
  const [convertSourceLead, setConvertSourceLead] = React.useState<Lead | null>(
    null
  );

  React.useEffect(() => {
    setSearchInput(urlState.q);
  }, [urlState.q]);

  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + leadsListUrlPatch(next));
    },
    [pathname, router, urlState]
  );

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      if (searchInput.trim() === urlState.q.trim()) return;
      replaceListUrl({ page: 1, q: searchInput.trim() });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [replaceListUrl, searchInput, urlState.q]);

  const listQuery = useLeadsList({
    limit: PAGE_SIZE,
    offset,
    converted: leadsListApiConverted(urlState.statusView),
    q: urlState.q || undefined,
    enabled: queriesEnabled,
  });

  const invalidateList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("leads", "list"),
    });
  }, [queryClient]);

  const invalidateCustomersList = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("customers", "list"),
    });
  }, [queryClient]);

  const openLeadDialog = React.useCallback(
    (lead: Lead, dialogMode: "edit" | "view") => {
      setEditLead(lead);
      setLeadDialogMode(dialogMode);
      setEditOpen(true);
    },
    []
  );

  return (
    <>
      <DashboardChrome
        title="Leads"
        actions={
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            onClick={() => setCreateOpen(true)}
          >
            + New Lead
          </Button>
        }
      />
      <LeadsScreen
        leads={listQuery.data?.items ?? []}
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
        onEditLead={(lead) => openLeadDialog(lead, "edit")}
        onViewLead={(lead) => openLeadDialog(lead, "view")}
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: LeadsListViewFilter) =>
          replaceListUrl({ statusView, page: 1 })
        }
      />
      <LeadDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmitForm={async (values) => {
          try {
            await createLead(toLeadCreateRequest(values));
            await invalidateList();
            toast.success("Lead created");
          } catch (error) {
            toast.error("Could not create lead", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      {editOpen && editLead ? (
        <LeadDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          mode={leadDialogMode}
          sourceStatus={editLead.status}
          defaultValues={leadToFormValues(editLead)}
          onConvertToCustomer={
            isActiveLeadOrMock(editLead.status)
              ? () => {
                  setConvertSourceLead(editLead);
                  setConvertCustomerOpen(true);
                  setEditOpen(false);
                }
              : undefined
          }
          onSubmitForm={async (values) => {
            if (leadDialogMode === "view") return;
            try {
              await updateLeadById(editLead.id, toLeadUpdateRequest(values));
              await invalidateList();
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
            await createCustomer(toCustomerCreateRequest(values));
            await Promise.all([invalidateList(), invalidateCustomersList()]);
            toast.success("Customer created");
            setConvertSourceLead(null);
          } catch (error) {
            toast.error("Could not create customer", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
    </>
  );
}