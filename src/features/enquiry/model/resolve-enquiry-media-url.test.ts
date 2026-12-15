import { afterEach, describe, expect, it, vi } from "vitest";

import { resetPublicEnvCache } from "@/config/env";
import {
  enquiryMediaDisplayLabel,
  enquiryMediaKindFromFile,
  enquiryMediaKindFromUrl,
  enquiryMediaLabelFromUrl,
  resolveEnquiryMediaUrl,
} from "@/features/enquiry/model/resolve-enquiry-media-url";

describe("resolveEnquiryMediaUrl", () => {
  afterEach(() => {
    resetPublicEnvCache();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("passes through absolute URLs", () => {
    expect(resolveEnquiryMediaUrl("https://cdn.example.com/a.pdf")).toBe(
      "https://cdn.example.com/a.pdf"
    );
  });

  it("prefixes relative API paths", () => {
    expect(resolveEnquiryMediaUrl("/api/v1/files/abc.png")).toMatch(
      /\/api\/v1\/files\/abc\.png$/
    );
  });

  it("rewrites absolute API URLs to same-origin paths in browser dev proxy", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8080");
    resetPublicEnvCache();
    vi.stubGlobal("window", {
      location: { origin: "http://localhost:3000" },
    } as Window);

    expect(
      resolveEnquiryMediaUrl(
        "http://localhost:8080/api/v1/media/8058f50225cd4fd5.xlsx"
      )
    ).toBe("/api/v1/media/8058f50225cd4fd5.xlsx");
  });
});

describe("enquiryMediaLabelFromUrl", () => {
  it("uses the storage object name, not the proxy path", () => {
    expect(
      enquiryMediaLabelFromUrl(
        "https://project.supabase.co/storage/v1/object/public/bucket/enquiry-media/618e4db56fd44208b541bfe6239aba66.xlsx",
        0
      )
    ).toBe("618e4db56fd44208b541bfe6239aba66.xlsx");
  });
});

describe("enquiryMediaKindFromUrl", () => {
  it("detects images, PDFs, spreadsheets, and documents", () => {
    expect(enquiryMediaKindFromUrl("/x/photo.JPG")).toBe("image");
    expect(enquiryMediaKindFromUrl("/x/doc.pdf")).toBe("pdf");
    expect(enquiryMediaKindFromUrl("/x/84e4ed22.xlsx")).toBe("spreadsheet");
    expect(enquiryMediaKindFromUrl("/x/legacy.xls")).toBe("spreadsheet");
    expect(enquiryMediaKindFromUrl("/x/export.csv")).toBe("spreadsheet");
    expect(enquiryMediaKindFromUrl("/x/spec.docx")).toBe("document");
    expect(enquiryMediaKindFromUrl("/x/data.bin")).toBe("unknown");
  });
});

describe("enquiryMediaDisplayLabel", () => {
  it("prefers the uploaded filename over the storage object name", () => {
    expect(
      enquiryMediaDisplayLabel(
        {
          url: "https://storage.test/enquiry-media/uuid.xlsx",
          fileName: "Customer BOQ Dec 2026.xlsx",
        },
        0
      )
    ).toBe("Customer BOQ Dec 2026.xlsx");
  });
});

describe("enquiryMediaKindFromFile", () => {
  it("uses the API media type before the storage path", () => {
    expect(
      enquiryMediaKindFromFile({
        url: "/enquiry-media/deadbeef",
        mediaType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        fileName: "report.xlsx",
      })
    ).toBe("spreadsheet");
  });
});

describe("enquiryMediaLabelFromUrl", () => {
  it("uses the last path segment", () => {
    expect(
      enquiryMediaLabelFromUrl("/api/v1/media/requirements%20file.pdf", 0)
    ).toBe("requirements file.pdf");
  });
});