import type { z } from "zod";

import { idempotencyKeySchema } from "@/lib/api/idempotency-key";

export type StockWriteDraftKind = "adjustment" | "transfer";

const DRAFT_STORAGE_KEY: Record<StockWriteDraftKind, string> = {
  adjustment: "al.stock-write.draft.adjustment.v1",
  transfer: "al.stock-write.draft.transfer.v1",
};

export const SINGLE_ADJUSTMENT_IDEM_STORAGE_KEY =
  "al.stock-write.idempotency.single-adjustment.v1";

function sessionStore(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function readStockWriteDraft<T>(
  kind: StockWriteDraftKind,
  valuesSchema: z.ZodType<T>
): T | null {
  const storage = sessionStore();
  if (!storage) return null;
  const raw = storage.getItem(DRAFT_STORAGE_KEY[kind]);
  if (!raw) return null;
  try {
    const json: unknown = JSON.parse(raw);
    if (
      typeof json !== "object" ||
      json === null ||
      !("values" in json)
    ) {
      storage.removeItem(DRAFT_STORAGE_KEY[kind]);
      return null;
    }
    const parsed = valuesSchema.safeParse((json as { values: unknown }).values);
    if (!parsed.success) {
      storage.removeItem(DRAFT_STORAGE_KEY[kind]);
      return null;
    }
    return parsed.data;
  } catch {
    storage.removeItem(DRAFT_STORAGE_KEY[kind]);
    return null;
  }
}

export function writeStockWriteDraft<T>(
  kind: StockWriteDraftKind,
  values: T,
  hasContent: (values: T) => boolean
): void {
  const storage = sessionStore();
  if (!storage) return;
  if (!hasContent(values)) {
    storage.removeItem(DRAFT_STORAGE_KEY[kind]);
    return;
  }
  const payload = {
    savedAt: new Date().toISOString(),
    values,
  };
  storage.setItem(DRAFT_STORAGE_KEY[kind], JSON.stringify(payload));
}

export function clearStockWriteDraft(kind: StockWriteDraftKind): void {
  const storage = sessionStore();
  if (!storage) return;
  storage.removeItem(DRAFT_STORAGE_KEY[kind]);
}

export function readSingleAdjustmentIdempotencyKey(): string | null {
  const storage = sessionStore();
  if (!storage) return null;
  const raw = storage.getItem(SINGLE_ADJUSTMENT_IDEM_STORAGE_KEY);
  if (!raw) return null;
  try {
    const json: unknown = JSON.parse(raw);
    if (
      typeof json !== "object" ||
      json === null ||
      !("idempotencyKey" in json)
    ) {
      storage.removeItem(SINGLE_ADJUSTMENT_IDEM_STORAGE_KEY);
      return null;
    }
    const parsed = idempotencyKeySchema.safeParse(
      (json as { idempotencyKey: unknown }).idempotencyKey
    );
    if (!parsed.success) {
      storage.removeItem(SINGLE_ADJUSTMENT_IDEM_STORAGE_KEY);
      return null;
    }
    return parsed.data;
  } catch {
    storage.removeItem(SINGLE_ADJUSTMENT_IDEM_STORAGE_KEY);
    return null;
  }
}

export function writeSingleAdjustmentIdempotencyKey(idempotencyKey: string): void {
  const storage = sessionStore();
  if (!storage) return;
  storage.setItem(
    SINGLE_ADJUSTMENT_IDEM_STORAGE_KEY,
    JSON.stringify({
      idempotencyKey,
      savedAt: new Date().toISOString(),
    })
  );
}

export function clearSingleAdjustmentIdempotencyKey(): void {
  const storage = sessionStore();
  if (!storage) return;
  storage.removeItem(SINGLE_ADJUSTMENT_IDEM_STORAGE_KEY);
}