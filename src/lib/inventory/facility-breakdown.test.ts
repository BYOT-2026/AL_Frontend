import { describe, expect, it } from "vitest";
import {
  buildFacilityBreakdown,
  withKnownFacilities,
} from "./facility-breakdown";

const locations = [
  { id: "first", name: "Central Depot" },
  { id: "second", name: "Store 1" },
  { id: "third", name: "Store 2" },
];

describe("facility breakdown", () => {
  it("shows every named facility, with blank quantities for missing and zero stock", () => {
    expect(
      buildFacilityBreakdown(locations, [
        { id: "second", name: "Store 1", quantity: "12.500" },
        { id: "third", name: "Store 2", quantity: "0.000" },
      ])
    ).toEqual([
      { ...locations[0], quantity: null },
      { ...locations[1], quantity: "12.500" },
      { ...locations[2], quantity: null },
    ]);
  });

  it("retains facility quantities even if the location is missing from the directory", () => {
    expect(
      buildFacilityBreakdown(
        [],
        [{ id: "old", name: "Previous location", quantity: "3" }]
      )
    ).toEqual([{ id: "old", name: "Previous location", quantity: "3" }]);
  });

  it("uses known locations if the full directory is unavailable", () => {
    const directory = withKnownFacilities(
      { status: "unavailable", locations: [locations[0]] },
      [locations[0], locations[1]]
    );
    expect(directory).toEqual({
      status: "unavailable",
      locations: [locations[0], locations[1]],
    });
  });
});
