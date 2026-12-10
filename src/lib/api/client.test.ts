import { afterEach, describe, expect, it, vi } from "vitest";

import { createApiClient, serializeQueryParams } from "@/lib/api/client";
import { ApiError, isApiError } from "@/lib/api/errors";

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

describe("serializeQueryParams", () => {
  it("serializes primitives and arrays while skipping nullish", () => {
    expect(
      serializeQueryParams({
        q: "panel",
        page: 1,
        active: true,
        tags: ["led", null, "stock"],
        unused: undefined,
        empty: null,
      })
    ).toBe("?q=panel&page=1&active=true&tags=led&tags=stock");
  });
});

describe("createApiClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns successful JSON responses with meta", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: "1" }, { status: 200 }));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
    });

    const result = await client.get<{ id: string }>("/items/1");
    expect(result.data).toEqual({ id: "1" });
    expect(result.meta.status).toBe(200);
    expect(result.meta.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.com/items/1",
      expect.objectContaining({ method: "GET" })
    );
  });

  it("handles empty 204 responses", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
    });

    const result = await client.delete<undefined>("/items/1");
    expect(result.data).toBeUndefined();
    expect(result.meta.status).toBe(204);
  });

  it("sets application/json for JSON object POST bodies", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: "1" }, { status: 201 }));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
    });

    await client.post("/api/v1/roles", {
      code: "custom",
      name: "Custom",
      permissions: ["master.view"],
    });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const headers = new Headers(init.headers);
    expect(headers.get("Content-Type")).toBe("application/json;charset=UTF-8");
    expect(init.body).toBe(
      JSON.stringify({
        code: "custom",
        name: "Custom",
        permissions: ["master.view"],
      })
    );
  });

  it("normalizes HTTP JSON error responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(
        {
          message: "Validation failed",
          fieldErrors: { email: ["Taken"] },
          code: "VALIDATION",
          requestId: "req_1",
        },
        { status: 422 }
      )
    );
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
    });

    await expect(
      client.post("/users", { email: "a@b.com" })
    ).rejects.toMatchObject({
      category: "validation",
      status: 422,
      code: "VALIDATION",
      requestId: "req_1",
      fieldErrors: { email: ["Taken"] },
    });
  });

  it("normalizes non-JSON error responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("Gateway broken", {
        status: 502,
        headers: { "Content-Type": "text/plain" },
      })
    );
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
    });

    await expect(client.get("/slow")).rejects.toMatchObject({
      category: "server",
      status: 502,
      message: "Gateway broken",
    });
  });

  it("maps network failures", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValue(new TypeError("Failed to fetch"));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
    });

    await expect(client.get("/items")).rejects.toMatchObject({
      category: "network",
      retryable: true,
    });
  });

  it("times out requests", async () => {
    vi.useFakeTimers();
    try {
      const fetchMock = vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener(
              "abort",
              () => {
                reject(new DOMException("Aborted", "AbortError"));
              },
              { once: true }
            );
          })
      );

      const client = createApiClient({
        baseUrl: "https://api.example.com",
        fetch: fetchMock as typeof fetch,
        timeoutMs: 50,
      });

      const pending = client.get("/hang");
      const expectation = expect(pending).rejects.toMatchObject({
        category: "timeout",
      });
      await vi.advanceTimersByTimeAsync(60);
      await expectation;
    } finally {
      vi.useRealTimers();
    }
  });

  it("supports external cancellation", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        })
    );
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock as typeof fetch,
      timeoutMs: 10_000,
    });

    const pending = client.get("/hang", { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ category: "cancelled" });
  });

  it("merges headers and serializes query params", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      defaultHeaders: { "X-App": "arkah" },
      fetch: fetchMock,
    });

    await client.get("/search", {
      query: { q: "led", page: 2 },
      headers: { "X-Request": "1" },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.com/search?q=led&page=2",
      expect.objectContaining({ method: "GET" })
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const headers = new Headers(init.headers);
    expect(headers.get("X-App")).toBe("arkah");
    expect(headers.get("X-Request")).toBe("1");
  });

  it("sends FormData without forcing multipart Content-Type", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
    });
    const formData = new FormData();
    formData.append("file", new Blob(["x"]), "x.txt");

    await client.post("/upload", formData);
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const headers = new Headers(init.headers);
    expect(headers.get("Content-Type")).toBeNull();
    expect(init.body).toBe(formData);
  });

  it("attaches CSRF headers from getCsrfHeaders", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
      auth: {
        credentials: "include",
        getCsrfHeaders: () => ({ "X-CSRF-Token": "csrf-test" }),
      },
    });

    await client.post("/api/v1/auth/change-password", {
      new_password: "Correct-horse-battery1",
    });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const headers = new Headers(init.headers);
    expect(headers.get("X-CSRF-Token")).toBe("csrf-test");
    expect(init.credentials).toBe("include");
  });

  it("invokes onUnauthorized for 401 without throwing a different category", async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.resolve(
        jsonResponse({ message: "Unauthorized" }, { status: 401 })
      )
    );
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
      auth: { onUnauthorized },
    });

    try {
      await client.get("/secure");
      expect.unreachable();
    } catch (error) {
      expect(isApiError(error)).toBe(true);
      expect((error as ApiError).category).toBe("authentication");
      expect(onUnauthorized).toHaveBeenCalledOnce();
      expect(fetchMock).toHaveBeenCalledTimes(2);
    }
  });

  it("retries once after onUnauthorized when the second attempt succeeds", async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ message: "Unauthorized" }, { status: 401 })
      )
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: fetchMock,
      auth: { onUnauthorized },
    });

    const result = await client.get<{ ok: boolean }>("/secure");
    expect(result.data).toEqual({ ok: true });
    expect(onUnauthorized).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
