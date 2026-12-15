import { getPublicEnv } from "@/config/env";
import { AUTH_ENDPOINTS } from "@/features/auth/api/endpoints";
import {
  authUserDtoSchema,
  normalizeAuthUser,
  type AuthUser,
} from "@/features/auth/types/auth-user.types";
import { hasPermissionKey, type PermissionKey } from "@/lib/permissions";

export type AuthPermissionResult =
  | { ok: true; user: AuthUser }
  | { ok: false; response: Response };

/**
 * Validates the session cookie against the backend `/auth/me` and a permission key.
 */
export async function requireAuthPermission(
  request: Request,
  permission: PermissionKey
): Promise<AuthPermissionResult> {
  const cookie = request.headers.get("cookie");
  if (!cookie?.trim()) {
    return {
      ok: false,
      response: Response.json(
        { error: { code: "UNAUTHORIZED", message: "Sign in required." } },
        { status: 401 }
      ),
    };
  }

  const { apiBaseUrl } = getPublicEnv();
  const meUrl = `${apiBaseUrl}${AUTH_ENDPOINTS.me}`;
  let meResponse: Response;
  try {
    meResponse = await fetch(meUrl, {
      headers: { cookie },
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      response: Response.json(
        {
          error: {
            code: "UPSTREAM_UNAVAILABLE",
            message: "Could not verify session.",
          },
        },
        { status: 503 }
      ),
    };
  }

  if (!meResponse.ok) {
    return {
      ok: false,
      response: Response.json(
        { error: { code: "UNAUTHORIZED", message: "Sign in required." } },
        { status: 401 }
      ),
    };
  }

  const body: unknown = await meResponse.json();
  const parsed = authUserDtoSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: Response.json(
        { error: { code: "UNAUTHORIZED", message: "Invalid session." } },
        { status: 401 }
      ),
    };
  }

  const user = normalizeAuthUser(parsed.data);
  if (!hasPermissionKey(user.permissions, permission)) {
    return {
      ok: false,
      response: Response.json(
        { error: { code: "FORBIDDEN", message: "You do not have access." } },
        { status: 403 }
      ),
    };
  }

  return { ok: true, user };
}