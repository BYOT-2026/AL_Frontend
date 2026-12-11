import { describe, expect, it } from "vitest";

import {
  formatLeadAndMockStatus,
  formatMasterActiveDisabledStatus,
  masterActiveDisabledStatusSchema,
  parseMasterActiveDisabledStatus,
} from "@/lib/masters/master-record-status";

describe("masterActiveDisabledStatusSchema", () => {
  it("accepts active and disabled", () => {
    expect(masterActiveDisabledStatusSchema.parse("active")).toBe("active");
    expect(masterActiveDisabledStatusSchema.parse("disabled")).toBe("disabled");
  });
});

describe("parseMasterActiveDisabledStatus", () => {
  it("maps legacy inactive to disabled", () => {
    expect(parseMasterActiveDisabledStatus("inactive")).toBe("disabled");
    expect(parseMasterActiveDisabledStatus("disabled")).toBe("disabled");
    expect(parseMasterActiveDisabledStatus("active")).toBe("active");
  });
});

describe("formatMasterActiveDisabledStatus", () => {
  it("labels active and disabled wire values", () => {
    expect(formatMasterActiveDisabledStatus("active")).toBe("Active");
    expect(formatMasterActiveDisabledStatus("disabled")).toBe("Disabled");
    expect(formatMasterActiveDisabledStatus("inactive")).toBe("Disabled");
  });
});

describe("formatLeadAndMockStatus", () => {
  it("labels active and converted only", () => {
    expect(formatLeadAndMockStatus("active")).toBe("Active");
    expect(formatLeadAndMockStatus("converted")).toBe("Converted");
  });
});