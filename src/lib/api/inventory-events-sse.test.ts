import { describe, expect, it } from "vitest";

import { parseInventorySseEvent } from "@/lib/api/inventory-events-sse";

describe("parseInventorySseEvent", () => {
  it("parses ready events", () => {
    expect(
      parseInventorySseEvent("ready", '{"version":"0"}')
    ).toEqual({ type: "ready", version: "0" });
  });

  it("parses inventory.changed events", () => {
    expect(
      parseInventorySseEvent("inventory.changed", '{"version":12}')
    ).toEqual({ type: "inventory.changed", version: "12" });
  });

  it("returns null for invalid payloads", () => {
    expect(parseInventorySseEvent("inventory.changed", "not-json")).toBeNull();
    expect(parseInventorySseEvent("other", '{"version":"1"}')).toBeNull();
  });
});