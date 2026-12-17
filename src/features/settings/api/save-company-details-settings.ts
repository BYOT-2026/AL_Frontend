import { createSetting } from "@/features/settings/api/create-setting";
import { listSettings } from "@/features/settings/api/list-settings";
import { updateSettingById } from "@/features/settings/api/update-setting";
import type { Setting } from "@/features/settings/model/setting.types";
import {
  activeCompanyDetailSettingsByType,
  COMPANY_DETAIL_SETTING_TYPE,
  COMPANY_DETAIL_SETTING_TYPES,
  companyDetailSettingValueSchema,
  companyDetailsFormFieldForType,
  companyDetailsFormSchema,
  type CompanyDetailSettingType,
  type CompanyDetailsFormValues,
  type CompanyDetailsSettingsByType,
} from "@/lib/settings/company-details-setting";

export async function loadCompanyDetailSettingsByType(): Promise<CompanyDetailsSettingsByType> {
  const pages = await Promise.all(
    COMPANY_DETAIL_SETTING_TYPES.map((type) =>
      listSettings({ type, limit: 100 })
    )
  );
  const merged: Setting[] = pages.flatMap((page) => page.items);
  return activeCompanyDetailSettingsByType(merged);
}

/** Includes disabled rows so clears can PATCH `status: disabled`. */
export async function loadCompanyDetailSettingsForSave(): Promise<{
  activeByType: CompanyDetailsSettingsByType;
  latestByType: Partial<Record<CompanyDetailSettingType, Setting>>;
}> {
  const pages = await Promise.all(
    COMPANY_DETAIL_SETTING_TYPES.map((type) =>
      listSettings({ type, limit: 100 })
    )
  );
  const merged: Setting[] = pages.flatMap((page) => page.items);
  const latestByType: Partial<Record<CompanyDetailSettingType, Setting>> = {};
  const sorted = [...merged]
    .filter((row) =>
      COMPANY_DETAIL_SETTING_TYPES.includes(
        row.type as CompanyDetailSettingType
      )
    )
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  for (const row of sorted) {
    const type = row.type as CompanyDetailSettingType;
    if (!latestByType[type]) {
      latestByType[type] = row;
    }
  }
  return {
    activeByType: activeCompanyDetailSettingsByType(merged),
    latestByType,
  };
}

export async function saveCompanyDetailsSettings(
  values: CompanyDetailsFormValues
): Promise<void> {
  const parsed = companyDetailsFormSchema.parse(values);
  const { latestByType } = await loadCompanyDetailSettingsForSave();

  for (const type of COMPANY_DETAIL_SETTING_TYPES) {
    const formKey = companyDetailsFormFieldForType(type);
    const raw = parsed[formKey]?.trim() ?? "";
    const existing = latestByType[type];

    if (type === COMPANY_DETAIL_SETTING_TYPE.name && raw === "") {
      throw new Error("Company name is required");
    }

    if (raw === "") {
      if (existing && existing.status === "active") {
        await updateSettingById(existing.id, {
          type,
          status: "disabled",
        });
      }
      continue;
    }

    const wireValue = companyDetailSettingValueSchema(type).parse(raw);
    if (existing) {
      await updateSettingById(existing.id, {
        type,
        value: wireValue,
        status: "active",
      });
    } else {
      await createSetting({
        type,
        value: wireValue,
        status: "active",
      });
    }
  }
}