import { z } from "zod";

/**
 * Public (browser-accessible) environment configuration.
 * Only `NEXT_PUBLIC_*` values belong here — never put secrets in this schema.
 */

export const appEnvSchema = z.enum(["development", "test", "production"]);

export type AppEnv = z.infer<typeof appEnvSchema>;

const publicEnvSchema = z
  .object({
    NEXT_PUBLIC_APP_NAME: z
      .string()
      .trim()
      .min(1, "NEXT_PUBLIC_APP_NAME is required"),
    NEXT_PUBLIC_APP_ENV: appEnvSchema,
    NEXT_PUBLIC_API_BASE_URL: z.string().trim().optional(),
  })
  .superRefine((value, ctx) => {
    const rawUrl = value.NEXT_PUBLIC_API_BASE_URL?.trim();

    if (value.NEXT_PUBLIC_APP_ENV === "production") {
      if (!rawUrl) {
        ctx.addIssue({
          code: "custom",
          path: ["NEXT_PUBLIC_API_BASE_URL"],
          message:
            "NEXT_PUBLIC_API_BASE_URL is required when NEXT_PUBLIC_APP_ENV=production",
        });
        return;
      }

      const parsed = z.url().safeParse(rawUrl);
      if (!parsed.success) {
        ctx.addIssue({
          code: "custom",
          path: ["NEXT_PUBLIC_API_BASE_URL"],
          message: "NEXT_PUBLIC_API_BASE_URL must be a valid URL",
        });
        return;
      }

      if (isLocalhostUrl(parsed.data)) {
        ctx.addIssue({
          code: "custom",
          path: ["NEXT_PUBLIC_API_BASE_URL"],
          message:
            "NEXT_PUBLIC_API_BASE_URL must not point to localhost in production",
        });
      }
      return;
    }

    if (rawUrl) {
      const parsed = z.url().safeParse(rawUrl);
      if (!parsed.success) {
        ctx.addIssue({
          code: "custom",
          path: ["NEXT_PUBLIC_API_BASE_URL"],
          message: "NEXT_PUBLIC_API_BASE_URL must be a valid URL",
        });
      }
    }
  });

export type PublicEnvInput = z.input<typeof publicEnvSchema>;

export type PublicEnv = {
  appName: string;
  appEnv: AppEnv;
  /** Absolute API origin/base path used by the shared HTTP client. */
  apiBaseUrl: string;
  /** True when the value is browser-exposed (`NEXT_PUBLIC_*`). */
  isPublic: true;
};

const DEVELOPMENT_API_FALLBACK = "http://localhost:3001/api";

let cachedEnv: PublicEnv | null = null;

export function isLocalhostUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname === "[::1]"
    );
  } catch {
    return false;
  }
}

/**
 * Parse and validate public env from an arbitrary record (tests / Storybook).
 * Does not read `process.env` unless the caller passes it.
 */
export function parsePublicEnv(
  source: Record<string, string | undefined>
): PublicEnv {
  const result = publicEnvSchema.safeParse({
    NEXT_PUBLIC_APP_NAME:
      source.NEXT_PUBLIC_APP_NAME?.trim() || "Arkah Lighting",
    NEXT_PUBLIC_APP_ENV: source.NEXT_PUBLIC_APP_ENV || "development",
    NEXT_PUBLIC_API_BASE_URL: source.NEXT_PUBLIC_API_BASE_URL,
  });

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const rawUrl = result.data.NEXT_PUBLIC_API_BASE_URL?.trim();
  const apiBaseUrl =
    rawUrl && rawUrl.length > 0
      ? rawUrl.replace(/\/+$/, "")
      : result.data.NEXT_PUBLIC_APP_ENV === "production"
        ? ""
        : DEVELOPMENT_API_FALLBACK;

  return {
    appName: result.data.NEXT_PUBLIC_APP_NAME,
    appEnv: result.data.NEXT_PUBLIC_APP_ENV,
    apiBaseUrl,
    isPublic: true,
  };
}

/**
 * Cached public env for the running app.
 * Next.js inlines `NEXT_PUBLIC_*` at build time for client bundles.
 */
export function getPublicEnv(): PublicEnv {
  if (cachedEnv) return cachedEnv;
  cachedEnv = parsePublicEnv({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
    // Prefer the documented public var; accept NEXT_PUBLIC_API_URL as alias.
    NEXT_PUBLIC_API_BASE_URL:
      process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL,
  });
  return cachedEnv;
}

/** Test helper — clears the module cache between cases. */
export function resetPublicEnvCache(): void {
  cachedEnv = null;
}

/**
 * Server-only configuration boundary.
 * Intentionally empty in this phase — do not place JWT secrets or private
 * keys in the frontend. Extend during IAM only with non-secret server config.
 */
export type ServerEnv = {
  isPublic: false;
};

export function getServerEnv(): ServerEnv {
  return { isPublic: false };
}
