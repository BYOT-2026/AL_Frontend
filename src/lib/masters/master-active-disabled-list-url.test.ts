import { describe, expect, it } from "vitest";

import {
  masterActiveDisabledApiStatus,
  parseMasterActiveDisabledStatusView,
} from "@/lib/masters/master-active-disabled-list-url";
import { customersListUrlPatch } from "@/features/customer/model/customers-list-url";
import {
  leadMockListApiConverted,
  parseLeadMockListView,
} from "@/lib/masters/lead-mock-list-url";
import { leadsListUrlPatch } from "@/features/lead/model/leads-list-url";
import { tempItemsListUrlPatch } from "@/features/temp-item/model/temp-items-list-url";

describe("master active/disabled list URL", () => {
  it("defaults to active when status is omitted", () => {
    expect(parseMasterActiveDisabledStatusView(new URLSearchParams())).toBe(
      "active"
    );
    expect(masterActiveDisabledApiStatus("active")).toBe("active");
    expect(customersListUrlPatch({ page: 1, q: "" })).toBe("");
  });

  it("serializes disabled and all", () => {
    expect(
      customersListUrlPatch({ page: 1, statusView: "disabled" })
    ).toBe("?status=disabled");
    expect(customersListUrlPatch({ page: 1, statusView: "all" })).toBe(
      "?status=all"
    );
    expect(masterActiveDisabledApiStatus("all")).toBeUndefined();
  });
});

describe("lead/mock list URL", () => {
  it("maps converted views to API", () => {
    expect(parseLeadMockListView(new URLSearchParams())).toBe("active");
    expect(leadMockListApiConverted("active")).toBe(false);
    expect(leadMockListApiConverted("converted")).toBe(true);
    expect(leadMockListApiConverted("all")).toBeUndefined();
  });

  it("serializes converted and all", () => {
    expect(tempItemsListUrlPatch({ page: 1, statusView: "converted" })).toBe(
      "?status=converted"
    );
    expect(tempItemsListUrlPatch({ page: 1, statusView: "all" })).toBe(
      "?status=all"
    );
    expect(leadsListUrlPatch({ page: 1, statusView: "converted" })).toBe(
      "?status=converted"
    );
  });
});