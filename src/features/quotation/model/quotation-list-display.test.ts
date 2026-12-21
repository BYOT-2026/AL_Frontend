import { describe, expect, it } from "vitest";

import {
  quotationListBackupExecutiveNames,
  quotationListBackupExecutivesLabel,
} from "@/features/quotation/model/quotation-list-display";

describe("quotationListBackupExecutivesLabel", () => {
  it("joins backup executive names from the list row", () => {
    expect(
      quotationListBackupExecutivesLabel({
        backupExecutiveIds: null,
        backupExecutiveNames: [" Neha ", null, "Ravi"],
      })
    ).toBe("Neha, Ravi");
  });

  it("returns em dash when there are no names or ids", () => {
    expect(
      quotationListBackupExecutivesLabel({
        backupExecutiveIds: null,
        backupExecutiveNames: [],
      })
    ).toBe("—");
  });
});

describe("quotationListBackupExecutiveNames", () => {
  it("filters empty backup names", () => {
    expect(
      quotationListBackupExecutiveNames({
        backupExecutiveNames: ["A", "", null, "B"],
      })
    ).toEqual(["A", "B"]);
  });
});