import { describe, expect, it } from "vitest";

import {
  enquiryBackupExecutivesDisplayName,
  enquiryPartyDisplayName,
  enquirySalesExecutiveDisplayName,
} from "@/features/enquiry/model/enquiry-display";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";

const listRow = {
  refName: null,
  leadName: "Acme Lead",
  customerName: null,
  salesExecutiveName: "Alex Rep",
  salesExecutive: null,
} satisfies Pick<Enquiry, "refName" | "leadName" | "customerName" | "salesExecutiveName" | "salesExecutive">;

describe("enquiry display helpers", () => {
  it("prefers lead or customer name on list rows", () => {
    expect(enquiryPartyDisplayName(listRow)).toBe("Acme Lead");
    expect(
      enquiryPartyDisplayName({
        refName: "Legacy Ref",
        leadName: null,
        customerName: "Customer Co",
      })
    ).toBe("Customer Co");
  });

  it("uses API sales executive name", () => {
    expect(enquirySalesExecutiveDisplayName(listRow)).toBe("Alex Rep");
  });

  it("resolves sales executive from user catalog when API name is missing", () => {
    const byId = new Map([["user-1", "Alex Rep"]]);
    expect(
      enquirySalesExecutiveDisplayName(
        {
          salesExecutiveName: null,
          salesExecutive: "user-1",
        },
        byId
      )
    ).toBe("Alex Rep");
  });

  it("joins backup executive names", () => {
    expect(
      enquiryBackupExecutivesDisplayName({
        backupExecutiveNames: ["Sam Backup", "Jordan Lee"],
        backupExecutive: null,
      })
    ).toBe("Sam Backup, Jordan Lee");
    expect(
      enquiryBackupExecutivesDisplayName({ backupExecutiveNames: null, backupExecutive: null })
    ).toBe("—");
  });
});