import { describe, expect, it } from "vitest";

import {
  enquiriesListApiStatus,
  enquiriesListUrlPatch,
  parseEnquiriesListUrl,
} from "@/features/enquiry/model/enquiries-list-url";

describe("parseEnquiriesListUrl", () => {
  it("parses status and search from query string", () => {
    const state = parseEnquiriesListUrl(
      new URLSearchParams("page=2&q=acme&status=draft")
    );
    expect(state).toEqual({
      page: 2,
      q: "acme",
      statusView: "draft",
    });
    expect(enquiriesListApiStatus(state.statusView)).toBe("draft");
    expect(enquiriesListUrlPatch(state)).toBe("?page=2&q=acme&status=draft");
  });

  it("maps submitted list filter to API status converted", () => {
    expect(enquiriesListApiStatus("submitted")).toBe("converted");
  });
});