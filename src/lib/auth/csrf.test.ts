import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  getCsrfHeaders,
  getCsrfToken,
  readCookieValue,
} from "@/lib/auth/csrf";

describe("readCookieValue", () => {
  it("reads the named cookie", () => {
    expect(
      readCookieValue("a=1; lt_csrf=abc%2Fdef; b=2", CSRF_COOKIE_NAME)
    ).toBe("abc/def");
  });

  it("returns undefined when missing", () => {
    expect(readCookieValue("a=1; b=2", CSRF_COOKIE_NAME)).toBeUndefined();
  });
});

describe("getCsrfHeaders", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns X-CSRF-Token when lt_csrf is present", () => {
    vi.stubGlobal("document", {
      cookie: `${CSRF_COOKIE_NAME}=token-value; other=1`,
    });
    expect(getCsrfToken()).toBe("token-value");
    expect(getCsrfHeaders()).toEqual({
      [CSRF_HEADER_NAME]: "token-value",
    });
  });

  it("returns undefined when the cookie is absent", () => {
    vi.stubGlobal("document", { cookie: "other=1" });
    expect(getCsrfHeaders()).toBeUndefined();
  });
});
