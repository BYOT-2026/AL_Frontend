import { describe, expect, it, vi } from "vitest";

import { createApiError } from "@/lib/api/errors";
import {
  clearAuthenticatedQueryCache,
  createQueryClient,
  queryDefaultOptions,
} from "@/lib/query/query-client";
import { createQueryKey } from "@/lib/query/query-keys";

describe("query client defaults", () => {
  it("disables mutation retries", () => {
    expect(queryDefaultOptions.mutations?.retry).toBe(false);
  });

  it("does not retry auth/validation failures", () => {
    const retry = queryDefaultOptions.queries?.retry;
    expect(typeof retry).toBe("function");
    if (typeof retry !== "function") return;

    expect(
      retry(
        0,
        createApiError({
          category: "authentication",
          message: "no",
          retryable: false,
        })
      )
    ).toBe(false);
    expect(
      retry(
        0,
        createApiError({
          category: "validation",
          message: "no",
          retryable: false,
        })
      )
    ).toBe(false);
    expect(
      retry(
        0,
        createApiError({ category: "server", message: "no", retryable: true })
      )
    ).toBe(true);
    expect(
      retry(
        2,
        createApiError({ category: "server", message: "no", retryable: true })
      )
    ).toBe(false);
  });

  it("isolates clients and supports targeted invalidation", async () => {
    const a = createQueryClient();
    const b = createQueryClient();
    expect(a).not.toBe(b);

    const key = createQueryKey("demo", "list");
    await a.prefetchQuery({
      queryKey: key,
      queryFn: async () => [{ id: 1 }],
    });
    expect(a.getQueryData(key)).toEqual([{ id: 1 }]);
    expect(b.getQueryData(key)).toBeUndefined();

    await a.invalidateQueries({ queryKey: createQueryKey("demo") });
    const state = a.getQueryState(key);
    expect(state?.isInvalidated).toBe(true);

    clearAuthenticatedQueryCache(a);
    expect(a.getQueryData(key)).toBeUndefined();
  });

  it("supports query cancellation", async () => {
    const client = createQueryClient();
    const queryFn = vi.fn(
      ({ signal }: { signal: AbortSignal }) =>
        new Promise((resolve) => {
          signal.addEventListener("abort", () => resolve("aborted"), {
            once: true,
          });
        })
    );

    const promise = client.fetchQuery({
      queryKey: createQueryKey("demo", "slow"),
      queryFn,
    });
    await client.cancelQueries({ queryKey: createQueryKey("demo", "slow") });
    await expect(promise).rejects.toThrow(/CancelledError/);
  });
});
