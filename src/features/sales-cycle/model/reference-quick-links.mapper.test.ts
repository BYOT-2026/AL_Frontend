import { describe, expect, it } from "vitest";

import { documentQuickLinksFromReferenceQuickLinks } from "@/features/sales-cycle/model/reference-quick-links.mapper";

describe("documentQuickLinksFromReferenceQuickLinks", () => {
  it("maps enquiry and quotation stages to document routes", () => {
    const links = documentQuickLinksFromReferenceQuickLinks({
      previous: {
        stage: "enquiry",
        documentId: "11111111-1111-4111-8111-111111111111",
        documentNumber: "ENQ-00012",
      },
      next: {
        stage: "quotation",
        documentId: "22222222-2222-4222-8222-222222222222",
        documentNumber: "SQ-00034",
      },
    });
    expect(links).toHaveLength(2);
    expect(links[0]?.href).toContain("11111111-1111-4111-8111-111111111111");
    expect(links[1]?.href).toContain("22222222-2222-4222-8222-222222222222");
  });
});