import { describe, expect, it } from "vitest";

import {
  activeCompanyDetailSettingsByType,
  COMPANY_DETAIL_SETTING_TYPE,
  companyDetailsFormFromSettings,
  companyDetailsFormSchema,
  companyDetailsForQuotationExport,
} from "@/lib/settings/company-details-setting";
import type { CompanyDetailSettingRow } from "@/lib/settings/company-details-setting";

function row(
  type: string,
  value: string,
  updatedAt: string,
  id = "id"
): CompanyDetailSettingRow {
  return {
    id,
    type,
    value,
    status: "active",
    updatedAt,
  };
}

describe("companyDetailsFormSchema", () => {
  it("requires company name", () => {
    const parsed = companyDetailsFormSchema.safeParse({
      companyName: "",
      companyMobile: "",
      companyEmail: "",
      companyAddress: "",
    });
    expect(parsed.success).toBe(false);
  });

  it("requires 10 digits for company mobile when present", () => {
    const parsed = companyDetailsFormSchema.safeParse({
      companyName: "Arkah Enterprises",
      companyMobile: "12345",
      companyEmail: "",
      companyAddress: "",
    });
    expect(parsed.success).toBe(false);
  });

  it("validates email when present", () => {
    const parsed = companyDetailsFormSchema.safeParse({
      companyName: "Arkah Enterprises",
      companyMobile: "9133688088",
      companyEmail: "not-an-email",
      companyAddress: "",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("activeCompanyDetailSettingsByType", () => {
  it("keeps the newest active row per type", () => {
    const byType = activeCompanyDetailSettingsByType([
      row(COMPANY_DETAIL_SETTING_TYPE.name, "Old", "2026-01-01T00:00:00Z", "a"),
      row(COMPANY_DETAIL_SETTING_TYPE.name, "New", "2026-02-01T00:00:00Z", "b"),
    ]);
    expect(byType.company_name?.value).toBe("New");
  });
});

describe("companyDetailsForQuotationExport", () => {
  it("uses settings with defaults as fallback", () => {
    const form = companyDetailsFormFromSettings({
      [COMPANY_DETAIL_SETTING_TYPE.name]: row(
        COMPANY_DETAIL_SETTING_TYPE.name,
        "Acme Lighting",
        "2026-01-01T00:00:00Z"
      ),
    });
    expect(form.companyName).toBe("Acme Lighting");
    const header = companyDetailsForQuotationExport({
      [COMPANY_DETAIL_SETTING_TYPE.name]: row(
        COMPANY_DETAIL_SETTING_TYPE.name,
        "Acme Lighting",
        "2026-01-01T00:00:00Z"
      ),
    });
    expect(header.companyTitle).toBe("Acme Lighting");
    expect(header.companyMobile).toBe("9133688088");
    expect(header.companyEmail).toBeNull();
  });

  it("includes email and address when configured", () => {
    const header = companyDetailsForQuotationExport({
      [COMPANY_DETAIL_SETTING_TYPE.name]: row(
        COMPANY_DETAIL_SETTING_TYPE.name,
        "Acme",
        "2026-01-01T00:00:00Z"
      ),
      [COMPANY_DETAIL_SETTING_TYPE.email]: row(
        COMPANY_DETAIL_SETTING_TYPE.email,
        "sales@acme.in",
        "2026-01-01T00:00:00Z"
      ),
      [COMPANY_DETAIL_SETTING_TYPE.address]: row(
        COMPANY_DETAIL_SETTING_TYPE.address,
        "12 Market Road",
        "2026-01-01T00:00:00Z"
      ),
    });
    expect(header.companyEmail).toBe("sales@acme.in");
    expect(header.companyAddress).toBe("12 Market Road");
  });
});