import { describe, expect, it } from "vitest";

import { SUPPLIER_FORM_DEFAULTS } from "@/features/supplier/model/supplier-form.schema";
import { toSupplierUpdateRequest } from "@/features/supplier/model/supplier-form-mappers";

describe("toSupplierUpdateRequest", () => {
  it("always sends normalized status on PATCH", () => {
    const body = toSupplierUpdateRequest({
      ...SUPPLIER_FORM_DEFAULTS,
      name: "Acme",
      phone: "9845012345",
      gstType: "regular",
      status: "disabled",
    });
    expect(body.status).toBe("disabled");
  });

  it("defaults status to active when unset in form values", () => {
    const body = toSupplierUpdateRequest({
      ...SUPPLIER_FORM_DEFAULTS,
      name: "Acme",
      phone: "9845012345",
      gstType: "regular",
      status: undefined,
    });
    expect(body.status).toBe("active");
  });
});