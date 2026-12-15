import { describe, expect, it } from "vitest";

import { supplierUpdateRequestSchema } from "@/features/supplier/model/supplier.types";

function supplierPatchWireBody(
  payload: Record<string, unknown>
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value != null)
  );
}

describe("supplierUpdateRequestSchema", () => {
  it("keeps status on the wire payload", () => {
    const parsed = supplierUpdateRequestSchema.parse({
      name: "Acme",
      phone: "9845012345",
      status: "disabled",
    });
    expect(parsed.status).toBe("disabled");
  });
});

describe("supplier PATCH wire body", () => {
  it("drops null optional fields but keeps status", () => {
    const parsed = supplierUpdateRequestSchema.parse({
      name: "Acme",
      phone: "9845012345",
      status: "disabled",
    });
    const wire = supplierPatchWireBody(parsed);
    expect(wire.status).toBe("disabled");
    expect(wire).not.toHaveProperty("email");
    expect(wire.name).toBe("Acme");
  });
});