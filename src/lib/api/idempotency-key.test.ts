import { describe, expect, it } from "vitest";

import { createIdempotencyKey } from "@/lib/api/idempotency-key";

describe("createIdempotencyKey", () => {
  it("returns a non-empty string within OpenAPI max length", () => {
    const key = createIdempotencyKey();
    expect(key.length).toBeGreaterThan(0);
    expect(key.length).toBeLessThanOrEqual(120);
  });
});