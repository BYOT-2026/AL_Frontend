"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { toast } from "sonner";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  GlassIamDialogScrollArea,
  glassIamDialogFooterClassName,
  modalDialogContentClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { createSetting } from "@/features/settings/api/create-setting";
import { ensureDefaultAdjustmentTags } from "@/features/settings/api/ensure-default-adjustment-tags";
import { ensureDefaultEnquiryCancelReasons } from "@/features/settings/api/ensure-default-enquiry-cancel-reasons";
import { ensureDefaultExpenseCategories } from "@/features/settings/api/ensure-default-expense-categories";
import { ensureDefaultQuotationSplitNames } from "@/features/settings/api/ensure-default-quotation-split-names";
import { ensureDefaultCatalogTaxSettings } from "@/features/settings/api/ensure-default-catalog-tax-settings";
import { ensureDefaultPartyGeoSettings } from "@/features/settings/api/ensure-default-party-geo-settings";
import { pruneLegacyGstRateSettings } from "@/features/settings/api/prune-legacy-gst-rate-settings";
import { updateSettingById } from "@/features/settings/api/update-setting";
import { useSettingsList } from "@/features/settings/hooks/use-settings-list";
import type { Setting } from "@/features/settings/model/setting.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  DROPDOWN_SETTING_TYPE,
  DROPDOWN_SETTING_TYPES,
  dropdownSettingTypeLabel,
  type DropdownSettingType,
} from "@/lib/settings/dropdown-setting-types";
import { sanitizeGstRateSettingInput } from "@/lib/settings/gst-rate-setting-value";
import { settingValueInputSchemaForType } from "@/lib/settings/setting-value";
import {
  settingValueDuplicateAmong,
  settingValueDuplicateMessage,
} from "@/lib/settings/setting-value-uniqueness";
import { formatBrandForDisplay } from "@/lib/masters/brand/brand-name";
import {
  formatAdjustmentTagForDisplay,
  isProtectedAdjustmentTag,
} from "@/lib/settings/adjustment-tag-setting";
import { formatGstRateForDisplay } from "@/lib/masters/format-gst-rate";
import {
  formatGstApplicabilityForDisplay,
  formatTaxabilityTypeForDisplay,
} from "@/lib/settings/catalog-tax-setting";
import { formatExpenseCategoryForDisplay } from "@/lib/settings/expense-categories-setting";
import { formatQuotationSplitNameForDisplay } from "@/lib/settings/quotation-split-name-setting";
import { CompanyDetailsSettingsCard } from "@/features/configuration/components/company-details-settings-card";
import { cn } from "@/lib/utils";

type SettingsScreenTab = "company" | "page";

export function ConfigurationSettingsScreen() {
  const queryClient = useQueryClient();
  const [settingsTab, setSettingsTab] =
    React.useState<SettingsScreenTab>("company");
  const [selectedType, setSelectedType] = React.useState<DropdownSettingType>(
    DROPDOWN_SETTING_TYPES[0]
  );
  const [newValue, setNewValue] = React.useState("");
  const [valueError, setValueError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);
  const [valueEdit, setValueEdit] = React.useState<Setting | null>(null);
  const [editDraft, setEditDraft] = React.useState("");
  const [editError, setEditError] = React.useState<string | null>(null);
  const [isEditSaving, setIsEditSaving] = React.useState(false);

  const listQuery = useSettingsList({
    type: selectedType,
    loadAllPages: true,
    enabled: settingsTab === "page",
  });

  const invalidate = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("settings"),
    });
  }, [queryClient]);

  React.useEffect(() => {
    setNewValue("");
    setValueError(null);
  }, [selectedType]);

  React.useEffect(() => {
    const seedableTypes: DropdownSettingType[] = [
      DROPDOWN_SETTING_TYPE.adjustmentTag,
      DROPDOWN_SETTING_TYPE.reasonCode,
      DROPDOWN_SETTING_TYPE.quotationSplitName,
      DROPDOWN_SETTING_TYPE.expenseCategories,
      DROPDOWN_SETTING_TYPE.country,
      DROPDOWN_SETTING_TYPE.state,
      DROPDOWN_SETTING_TYPE.gstApplicability,
      DROPDOWN_SETTING_TYPE.taxabilityType,
    ];
    if (!seedableTypes.includes(selectedType)) {
      return;
    }
    if (!listQuery.isSuccess || listQuery.data.total > 0) return;

    const ensure = (): Promise<boolean> => {
      if (selectedType === DROPDOWN_SETTING_TYPE.adjustmentTag) {
        return ensureDefaultAdjustmentTags();
      }
      if (selectedType === DROPDOWN_SETTING_TYPE.reasonCode) {
        return ensureDefaultEnquiryCancelReasons();
      }
      if (selectedType === DROPDOWN_SETTING_TYPE.quotationSplitName) {
        return ensureDefaultQuotationSplitNames();
      }
      if (selectedType === DROPDOWN_SETTING_TYPE.expenseCategories) {
        return ensureDefaultExpenseCategories();
      }
      if (
        selectedType === DROPDOWN_SETTING_TYPE.country ||
        selectedType === DROPDOWN_SETTING_TYPE.state
      ) {
        return ensureDefaultPartyGeoSettings(selectedType);
      }
      if (
        selectedType === DROPDOWN_SETTING_TYPE.gstApplicability ||
        selectedType === DROPDOWN_SETTING_TYPE.taxabilityType
      ) {
        return ensureDefaultCatalogTaxSettings(selectedType);
      }
      return Promise.resolve(false);
    };

    void ensure()
      .then((seeded) => {
        if (seeded) return invalidate();
      })
      .catch(() => {
        /* seed is best-effort; empty state remains editable */
      });
  }, [invalidate, listQuery.data?.total, listQuery.isSuccess, selectedType]);

  React.useEffect(() => {
    if (selectedType !== DROPDOWN_SETTING_TYPE.gstRate) return;
    if (!listQuery.isSuccess) return;

    void pruneLegacyGstRateSettings()
      .then((changed) => {
        if (changed) return invalidate();
      })
      .catch(() => {
        /* prune is best-effort */
      });
  }, [invalidate, listQuery.isSuccess, selectedType]);

  const onAddValue = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed =
      settingValueInputSchemaForType(selectedType).safeParse(newValue);
    if (!parsed.success) {
      setValueError(parsed.error.issues[0]?.message ?? "Invalid value");
      return;
    }
    if (settingValueDuplicateAmong(items, selectedType, parsed.data)) {
      setValueError(settingValueDuplicateMessage);
      return;
    }
    setValueError(null);
    setIsSaving(true);
    try {
      await createSetting({
        type: selectedType,
        value: parsed.data,
        status: "active",
      });
      await invalidate();
      setNewValue("");
      toast.success("Value added");
    } catch (error) {
      toast.error("Could not add value", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const openValueEdit = (setting: Setting) => {
    setValueEdit(setting);
    setEditDraft(formatSettingValueForDisplay(selectedType, setting.value));
    setEditError(null);
  };

  const closeValueEdit = () => {
    if (isEditSaving) return;
    setValueEdit(null);
    setEditDraft("");
    setEditError(null);
  };

  const onSaveValueEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!valueEdit) return;

    const parsed =
      settingValueInputSchemaForType(selectedType).safeParse(editDraft);
    if (!parsed.success) {
      setEditError(parsed.error.issues[0]?.message ?? "Invalid value");
      return;
    }
    if (
      settingValueDuplicateAmong(items, selectedType, parsed.data, {
        excludeId: valueEdit.id,
      })
    ) {
      setEditError(settingValueDuplicateMessage);
      return;
    }
    const unchanged =
      parsed.data ===
      formatSettingValueForDisplay(selectedType, valueEdit.value);
    if (unchanged) {
      closeValueEdit();
      return;
    }

    setEditError(null);
    setIsEditSaving(true);
    try {
      await updateSettingById(valueEdit.id, {
        type: selectedType,
        value: parsed.data,
      });
      await invalidate();
      toast.success("Value updated");
      setValueEdit(null);
      setEditDraft("");
    } catch (error) {
      toast.error("Could not update value", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setIsEditSaving(false);
    }
  };

  const onToggleStatus = async (setting: Setting) => {
    const nextStatus = setting.status === "active" ? "disabled" : "active";
    setUpdatingId(setting.id);
    try {
      await updateSettingById(setting.id, { status: nextStatus });
      await invalidate();
      toast.success(
        nextStatus === "active" ? "Value enabled" : "Value disabled"
      );
    } catch (error) {
      toast.error("Could not update value", {
        description: userFacingApiMessage(error),
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const items = listQuery.data?.items ?? [];

  return (
    <>
      <DashboardChrome title="Settings" />
      <PageContainer>
        <ContentArea className="gap-4">
          <Tabs
            value={settingsTab}
            onValueChange={(value) =>
              setSettingsTab(value as SettingsScreenTab)
            }
            className="w-full min-w-0 gap-4"
          >
            <TabsList
              variant="line"
              className="w-max max-w-none gap-3 sm:gap-4"
            >
              <TabsTrigger value="company" className="flex-none px-0">
                Company settings
              </TabsTrigger>
              <TabsTrigger value="page" className="flex-none px-0">
                Page settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="company" className="min-w-0">
              <CompanyDetailsSettingsCard />
            </TabsContent>

            <TabsContent value="page" className="min-w-0">
              <div
                className={cn(
                  "border-border/60 grid grid-cols-1 rounded-lg border",
                  "max-md:overflow-visible",
                  "md:h-[min(calc(100dvh-10rem),42rem)] md:min-h-72 md:grid-cols-[minmax(10rem,12rem)_1fr] md:grid-rows-[minmax(0,1fr)] md:overflow-hidden"
                )}
              >
                <nav
                  aria-label="Setting types"
                  className={cn(
                    "border-border/60 gap-1.5 p-2",
                    "flex snap-x snap-mandatory flex-row overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]",
                    "border-b md:min-h-0 md:snap-none md:flex-col md:overflow-y-auto md:overscroll-contain md:border-r md:border-b-0"
                  )}
                >
                  {DROPDOWN_SETTING_TYPES.map((type) => (
                    <SettingTypeNavItem
                      key={type}
                      label={dropdownSettingTypeLabel(type)}
                      active={selectedType === type}
                      count={
                        selectedType === type && listQuery.data
                          ? listQuery.data.total
                          : undefined
                      }
                      onClick={() => setSelectedType(type)}
                    />
                  ))}
                </nav>

                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-3 max-md:overflow-visible sm:gap-6 sm:p-4">
                  <form
                    className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
                    onSubmit={(event) => void onAddValue(event)}
                  >
                    <FormField
                      label="Value"
                      htmlFor="settings-new-value"
                      required
                      error={valueError ?? undefined}
                      className="min-w-0 flex-1"
                    >
                      <Input
                        id="settings-new-value"
                        value={newValue}
                        maxLength={
                          selectedType === DROPDOWN_SETTING_TYPE.gstRate
                            ? 20
                            : 200
                        }
                        inputMode={
                          selectedType === DROPDOWN_SETTING_TYPE.gstRate
                            ? "numeric"
                            : undefined
                        }
                        disabled={isSaving}
                        aria-invalid={Boolean(valueError)}
                        onChange={(event) => {
                          const raw = event.target.value;
                          setNewValue(
                            selectedType === DROPDOWN_SETTING_TYPE.gstRate
                              ? sanitizeGstRateSettingInput(raw)
                              : raw
                          );
                          if (valueError) setValueError(null);
                        }}
                      />
                    </FormField>
                    <Button
                      type="submit"
                      size="sm"
                      variant="saveSubmit"
                      disabled={isSaving || !newValue.trim()}
                      className="h-9 w-full shrink-0 sm:mb-0.5 sm:w-auto"
                    >
                      Add
                    </Button>
                  </form>

                  {listQuery.isError ? (
                    <ErrorState
                      title="Could not load values"
                      description={userFacingApiMessage(listQuery.error)}
                    >
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void listQuery.refetch()}
                      >
                        Retry
                      </Button>
                    </ErrorState>
                  ) : (
                    <SettingValuesPills
                      className="min-h-0 flex-1"
                      settingType={selectedType}
                      items={items}
                      isLoading={listQuery.isLoading}
                      updatingId={updatingId}
                      onToggle={onToggleStatus}
                      onEdit={openValueEdit}
                    />
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Dialog
            open={valueEdit != null}
            onOpenChange={(open) => {
              if (!open) closeValueEdit();
            }}
          >
            <DialogContent className={modalDialogContentClassName("max-w-sm")}>
              <DialogHeader className="shrink-0">
                <DialogTitle>Edit value</DialogTitle>
              </DialogHeader>
              <form
                id="settings-edit-value-form"
                className="flex min-h-0 flex-col"
                onSubmit={(event) => void onSaveValueEdit(event)}
              >
                <GlassIamDialogScrollArea>
                  <FormField
                    label="Value"
                    htmlFor="settings-edit-value"
                    required
                    error={editError ?? undefined}
                  >
                    <Input
                      id="settings-edit-value"
                      value={editDraft}
                      maxLength={
                        selectedType === DROPDOWN_SETTING_TYPE.gstRate
                          ? 20
                          : 200
                      }
                      inputMode={
                        selectedType === DROPDOWN_SETTING_TYPE.gstRate
                          ? "numeric"
                          : undefined
                      }
                      disabled={isEditSaving}
                      aria-invalid={Boolean(editError)}
                      onChange={(event) => {
                        const raw = event.target.value;
                        setEditDraft(
                          selectedType === DROPDOWN_SETTING_TYPE.gstRate
                            ? sanitizeGstRateSettingInput(raw)
                            : raw
                        );
                        if (editError) setEditError(null);
                      }}
                    />
                  </FormField>
                </GlassIamDialogScrollArea>
              </form>
              <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isEditSaving}
                  onClick={closeValueEdit}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  form="settings-edit-value-form"
                  size="sm"
                  variant="saveSubmit"
                  disabled={isEditSaving || !editDraft.trim()}
                >
                  Save
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ContentArea>
      </PageContainer>
    </>
  );
}

function SettingTypeNavItem({
  label,
  active,
  count,
  onClick,
}: {
  label: string;
  active: boolean;
  count?: number;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-current={active ? "true" : undefined}
      aria-label={count !== undefined ? `${label} (${count} values)` : label}
      onClick={onClick}
      className={cn(
        "h-auto min-h-9 justify-between gap-2 px-3 py-2 text-left",
        "w-max max-w-[min(100%,14rem)] shrink-0 snap-start whitespace-nowrap md:w-full md:max-w-none md:shrink md:whitespace-normal",
        active
          ? "border-ring bg-background/70 text-foreground ring-ring ring-1 ring-inset"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      <span className="min-w-0 flex-1 truncate text-sm leading-snug md:overflow-visible md:whitespace-normal">
        {label}
      </span>
      {count !== undefined ? (
        <span className="text-muted-foreground shrink-0 text-[0.65rem] tabular-nums">
          {count}
        </span>
      ) : null}
    </Button>
  );
}

function formatSettingValueForDisplay(
  settingType: DropdownSettingType,
  value: string
): string {
  if (settingType === DROPDOWN_SETTING_TYPE.gstRate) {
    return formatGstRateForDisplay(value);
  }
  if (settingType === DROPDOWN_SETTING_TYPE.brand) {
    return formatBrandForDisplay(value);
  }
  if (settingType === DROPDOWN_SETTING_TYPE.adjustmentTag) {
    return formatAdjustmentTagForDisplay(value);
  }
  if (settingType === DROPDOWN_SETTING_TYPE.gstApplicability) {
    return formatGstApplicabilityForDisplay(value);
  }
  if (settingType === DROPDOWN_SETTING_TYPE.taxabilityType) {
    return formatTaxabilityTypeForDisplay(value);
  }
  if (settingType === DROPDOWN_SETTING_TYPE.quotationSplitName) {
    return formatQuotationSplitNameForDisplay(value);
  }
  if (settingType === DROPDOWN_SETTING_TYPE.expenseCategories) {
    return formatExpenseCategoryForDisplay(value);
  }
  return value;
}

function SettingValuesPills({
  className,
  settingType,
  items,
  isLoading,
  updatingId,
  onToggle,
  onEdit,
}: {
  className?: string;
  settingType: DropdownSettingType;
  items: Setting[];
  isLoading: boolean;
  updatingId: string | null;
  onToggle: (setting: Setting) => void;
  onEdit: (setting: Setting) => void;
}) {
  const activeItems = items.filter((item) => item.status === "active");
  const disabledItems = items.filter((item) => item.status === "disabled");

  return (
    <div
      className={cn(
        "grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-hidden sm:grid-cols-2 md:grid-rows-[minmax(0,1fr)]",
        className
      )}
    >
      <ValuesPillBucket
        title="Active"
        settingType={settingType}
        items={activeItems}
        isLoading={isLoading}
        updatingId={updatingId}
        onToggle={onToggle}
        onEdit={onEdit}
      />
      <ValuesPillBucket
        title="Disabled"
        settingType={settingType}
        items={disabledItems}
        isLoading={isLoading}
        updatingId={updatingId}
        onToggle={onToggle}
        onEdit={onEdit}
      />
    </div>
  );
}

function ValuesPillBucket({
  title,
  settingType,
  items,
  isLoading,
  updatingId,
  onToggle,
  onEdit,
}: {
  title: string;
  settingType: DropdownSettingType;
  items: Setting[];
  isLoading: boolean;
  updatingId: string | null;
  onToggle: (setting: Setting) => void;
  onEdit: (setting: Setting) => void;
}) {
  return (
    <section
      className="border-border/60 flex min-h-[10rem] flex-1 flex-col gap-2 overflow-hidden rounded-lg border p-3 md:min-h-0"
      aria-label={`${title} values`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {title}
        </h3>
        <span className="text-muted-foreground text-xs tabular-nums">
          {isLoading && items.length === 0 ? "…" : items.length}
        </span>
      </div>

      {isLoading && items.length === 0 ? (
        <p className="text-muted-foreground text-sm" aria-live="polite">
          Loading…
        </p>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain md:max-h-none">
          {items.map((setting) => {
            const isActive = setting.status === "active";
            const isUpdating = updatingId === setting.id;
            const toggleLabel = isActive ? "Disable" : "Enable";
            const displayValue = formatSettingValueForDisplay(
              settingType,
              setting.value
            );
            const isProtectedTag =
              settingType === DROPDOWN_SETTING_TYPE.adjustmentTag &&
              isProtectedAdjustmentTag(setting.value);

            return (
              <li key={setting.id}>
                <div
                  className={cn(
                    "border-border/60 bg-background/40 flex w-full min-w-0 flex-col gap-2 rounded-md border px-3 py-2.5",
                    "sm:flex-row sm:items-center sm:justify-between sm:gap-3",
                    !isActive && "opacity-85"
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <Badge
                      variant={isActive ? "secondary" : "outline"}
                      className="h-6 max-w-full shrink-0 font-normal"
                    >
                      <span className="max-w-[min(100%,12rem)] truncate sm:max-w-[16rem]">
                        {displayValue}
                      </span>
                    </Badge>
                    {isProtectedTag ? (
                      <span
                        className="text-muted-foreground inline-flex shrink-0 items-center"
                        title="System tag — cannot be edited or disabled"
                        aria-label={`${displayValue} is a protected system tag`}
                      >
                        <Shield className="size-3.5" aria-hidden />
                      </span>
                    ) : null}
                  </div>
                  {isProtectedTag ? null : (
                    <div className="flex w-full shrink-0 gap-2 sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUpdating}
                        aria-label={`Edit ${displayValue}`}
                        className="h-8 min-h-8 flex-1 px-2 text-xs sm:flex-none sm:text-sm"
                        onClick={() => onEdit(setting)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUpdating}
                        aria-label={`${toggleLabel} ${displayValue}`}
                        className="h-8 min-h-8 flex-1 px-2 text-xs sm:flex-none sm:text-sm"
                        onClick={() => void onToggle(setting)}
                      >
                        {isUpdating ? "…" : toggleLabel}
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
