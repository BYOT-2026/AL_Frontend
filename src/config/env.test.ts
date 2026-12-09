import { afterEach, describe, expect, it } from "vitest";

import {
  getPublicEnv,
  getServerEnv,
  parsePublicEnv,
  resetPublicEnvCache,
} from "@/config/env";

describe("parsePublicEnv", () => {
  it("accepts valid development configuration", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
      NEXT_PUBLIC_APP_ENV: "development",
      NEXT_PUBLIC_API_BASE_URL: "http://localhost:3001/api",
    });
    expect(env).toMatchObject({
      appName: "Arkah Lighting",
      appEnv: "development",
      apiBaseUrl: "http://localhost:3001/api",
      isPublic: true,
    });
  });

  it("falls back to local API URL outside production when omitted", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
      NEXT_PUBLIC_APP_ENV: "test",
    });
    expect(env.apiBaseUrl).toBe("http://localhost:3001/api");
  });

  it("requires API base URL in production", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
        NEXT_PUBLIC_APP_ENV: "production",
      })
    ).toThrow(/NEXT_PUBLIC_API_BASE_URL is required/i);
  });

  it("rejects invalid API base URL", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
        NEXT_PUBLIC_APP_ENV: "development",
        NEXT_PUBLIC_API_BASE_URL: "not-a-url",
      })
    ).toThrow(/must be a valid URL/i);
  });

  it("rejects localhost API URL in production", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
        NEXT_PUBLIC_APP_ENV: "production",
        NEXT_PUBLIC_API_BASE_URL: "http://localhost:3001/api",
      })
    ).toThrow(/must not point to localhost/i);
  });

  it("defaults blank app name for local/test resilience", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_NAME: "",
      NEXT_PUBLIC_APP_ENV: "development",
    });
    expect(env.appName).toBe("Arkah Lighting");
  });

  it("rejects invalid app env values", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_APP_NAME: "Arkah Lighting",
        NEXT_PUBLIC_APP_ENV: "staging",
      })
    ).toThrow(/Invalid environment configuration/i);
  });
});

describe("getPublicEnv / getServerEnv", () => {
  afterEach(() => {
    resetPublicEnvCache();
  });

  it("reads process env with cache and keeps server env non-public", () => {
    process.env.NEXT_PUBLIC_APP_NAME = "Arkah Lighting";
    process.env.NEXT_PUBLIC_APP_ENV = "development";
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:3001/api";

    const first = getPublicEnv();
    const second = getPublicEnv();
    expect(first).toBe(second);
    expect(first.isPublic).toBe(true);
    expect(getServerEnv().isPublic).toBe(false);
  });
});
