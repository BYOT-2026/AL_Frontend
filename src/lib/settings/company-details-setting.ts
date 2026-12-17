import { z } from "zod";

import { optionalTenDigitMobile } from "@/lib/forms/validation";

export const COMPANY_DETAIL_SETTING_TYPE = {
  name: "company_name",
  mobile: "company_mobile",
  email: "company_email",
  address: "company_address",
} as const;

export const COMPANY_DETAIL_SETTING_TYPES = [
  COMPANY_DETAIL_SETTING_TYPE.name,
  COMPANY_DETAIL_SETTING_TYPE.mobile,
  COMPANY_DETAIL_SETTING_TYPE.email,
  COMPANY_DETAIL_SETTING_TYPE.address,
] as const;

export type CompanyDetailSettingType =
  (typeof COMPANY_DETAIL_SETTING_TYPES)[number];

export function isCompanyDetailSettingType(
  value: string
): value is CompanyDetailSettingType {
  return (COMPANY_DETAIL_SETTING_TYPES as readonly string[]).includes(value);
}

const optionalTrimmed = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

export const companyDetailsFormSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(1, "Company name is required")
    .max(200),
  companyMobile: optionalTenDigitMobile(),
  companyEmail: optionalTrimmed(200).refine(
    (value) => {
      const text = value ?? "";
      if (text === "") return true;
      return z.string().email().safeParse(text).success;
    },
    { message: "Enter a valid email" }
  ),
  companyAddress: optionalTrimmed(500),
});

export type CompanyDetailsFormValues = z.infer<typeof companyDetailsFormSchema>;

export const COMPANY_DETAILS_FORM_DEFAULTS: CompanyDetailsFormValues = {
  companyName: "",
  companyMobile: "",
  companyEmail: "",
  companyAddress: "",
};

export type CompanyDetailSettingRow = {
  id: string;
  type: string;
  value: string;
  status: "active" | "disabled";
  updatedAt: string;
};

export type CompanyDetailsSettingsByType = Partial<
  Record<CompanyDetailSettingType, CompanyDetailSettingRow>
>;

const FORM_KEY_BY_TYPE: Record<
  CompanyDetailSettingType,
  keyof CompanyDetailsFormValues
> = {
  [COMPANY_DETAIL_SETTING_TYPE.name]: "companyName",
  [COMPANY_DETAIL_SETTING_TYPE.mobile]: "companyMobile",
  [COMPANY_DETAIL_SETTING_TYPE.email]: "companyEmail",
  [COMPANY_DETAIL_SETTING_TYPE.address]: "companyAddress",
};

export function companyDetailSettingValueSchema(
  type: CompanyDetailSettingType
) {
  switch (type) {
    case COMPANY_DETAIL_SETTING_TYPE.name:
      return z.string().trim().min(1).max(200);
    case COMPANY_DETAIL_SETTING_TYPE.mobile:
      return z
        .string()
        .trim()
        .regex(/^\d{10}$/, "Enter a 10-digit mobile number");
    case COMPANY_DETAIL_SETTING_TYPE.email:
      return z.string().trim().email().max(200);
    case COMPANY_DETAIL_SETTING_TYPE.address:
      return z.string().trim().min(1).max(500);
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

/** Latest active row per company-detail `type` (ignores duplicate rows). */
export function activeCompanyDetailSettingsByType(
  settings: readonly CompanyDetailSettingRow[]
): CompanyDetailsSettingsByType {
  const map: CompanyDetailsSettingsByType = {};
  const sorted = [...settings]
    .filter(
      (row) =>
        isCompanyDetailSettingType(row.type) && row.status === "active"
    )
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

  for (const row of sorted) {
    const type = row.type as CompanyDetailSettingType;
    if (!map[type]) {
      map[type] = row;
    }
  }
  return map;
}

export function companyDetailsFormFromSettings(
  byType: CompanyDetailsSettingsByType
): CompanyDetailsFormValues {
  return {
    companyName: byType[COMPANY_DETAIL_SETTING_TYPE.name]?.value ?? "",
    companyMobile: byType[COMPANY_DETAIL_SETTING_TYPE.mobile]?.value ?? "",
    companyEmail: byType[COMPANY_DETAIL_SETTING_TYPE.email]?.value ?? "",
    companyAddress: byType[COMPANY_DETAIL_SETTING_TYPE.address]?.value ?? "",
  };
}

export function companyDetailsFormFieldForType(
  type: CompanyDetailSettingType
): keyof CompanyDetailsFormValues {
  return FORM_KEY_BY_TYPE[type];
}

export const QUOTATION_EXPORT_DEFAULT_COMPANY_NAME = "Arkah Enterprises";
export const QUOTATION_EXPORT_DEFAULT_COMPANY_MOBILE = "9133688088";

export type CompanyDetailsExportHeader = {
  companyTitle: string;
  companyMobile: string;
  companyEmail: string | null;
  companyAddress: string | null;
};

/** Active company settings for quotation PDF/Excel (fallback name/mobile only when unset). */
export function companyDetailsForQuotationExport(
  byType: CompanyDetailsSettingsByType
): CompanyDetailsExportHeader {
  const name =
    byType[COMPANY_DETAIL_SETTING_TYPE.name]?.value.trim() ||
    QUOTATION_EXPORT_DEFAULT_COMPANY_NAME;
  const mobile =
    byType[COMPANY_DETAIL_SETTING_TYPE.mobile]?.value.trim() ||
    QUOTATION_EXPORT_DEFAULT_COMPANY_MOBILE;
  const email =
    byType[COMPANY_DETAIL_SETTING_TYPE.email]?.value.trim() || null;
  const address =
    byType[COMPANY_DETAIL_SETTING_TYPE.address]?.value.trim() || null;
  return {
    companyTitle: name,
    companyMobile: mobile,
    companyEmail: email,
    companyAddress: address,
  };
}