import { afterEach, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  clearStockWriteDraft,
  readStockWriteDraft,
  writeStockWriteDraft,
} from "@/lib/inventory/stock-write-draft-session";
import { idempotencyKeySchema } from "@/lib/api/idempotency-key";

const IDEM = "11111111-1111-4111-8111-111111111111";

const testSchema = z.object({
  lines: z.array(
    z.object({
      itemId: z.string(),
      idempotencyKey: idempotencyKeySchema,
    })
  ),
});

afterEach(() => {
  sessionStorage.clear();
});

describe("stock-write-draft-session", () => {
  it("round-trips draft json in sessionStorage", () => {
    writeStockWriteDraft(
      "adjustment",
      { lines: [{ itemId: "a", idempotencyKey: IDEM }] },
      (values) => values.lines.some((line) => line.itemId.trim() !== "")
    );
    const restored = readStockWriteDraft("adjustment", testSchema);
    expect(restored?.lines[0]?.idempotencyKey).toBe(IDEM);
  });

  it("clears when hasContent returns false", () => {
    writeStockWriteDraft(
      "adjustment",
      { lines: [{ itemId: "", idempotencyKey: IDEM }] },
      () => false
    );
    expect(readStockWriteDraft("adjustment", testSchema)).toBeNull();
  });

  it("clearStockWriteDraft removes stored draft", () => {
    writeStockWriteDraft(
      "transfer",
      { lines: [{ itemId: "x", idempotencyKey: IDEM }] },
      () => true
    );
    clearStockWriteDraft("transfer");
    expect(readStockWriteDraft("transfer", testSchema)).toBeNull();
  });
});