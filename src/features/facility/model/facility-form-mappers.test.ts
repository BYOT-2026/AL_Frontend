import { describe, expect, it } from "vitest";

import {
  facilityToFormValues,
  toFacilityCreateRequest,
} from "@/features/facility/model/facility-form-mappers";
import type { Facility } from "@/features/facility/model/facility.types";

const sample: Facility = {
  id: "1",
  companyId: "c1",
  name: "Main Store",
  kind: "warehouse",
  address: "MG Road",
  phone: "9900000000",
  status: "active",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

describe("facility-form-mappers", () => {
  it("maps facility to form values", () => {
    expect(facilityToFormValues(sample)).toEqual({
      name: "Main Store",
      kind: "warehouse",
      address: "MG Road",
      phone: "9900000000",
    });
  });

  it("omits empty optional fields on create", () => {
    expect(
      toFacilityCreateRequest({
        name: "Dock",
        kind: "store",
        address: "",
        phone: "",
      })
    ).toEqual({
      name: "Dock",
      kind: "store",
      address: null,
      phone: null,
    });
  });
});