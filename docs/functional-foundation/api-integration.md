# API Integration Architecture

## Shared client

`createApiClient` / `createAppApiClient` wrap native `fetch`.

Capabilities:

- Configurable base URL
- GET / POST / PUT / PATCH / DELETE
- Query param serialization (skips null/undefined; repeats array keys)
- JSON bodies + automatic `Content-Type: application/json`
- FormData bodies **without** manually setting multipart `Content-Type`
- AbortSignal + timeout (default 30s)
- Empty responses (204 / empty body)
- Non-JSON error bodies
- Normalized `ApiError`
- Auth extension hooks for IAM

```ts
import { createAppApiClient } from "@/lib/api/client";

const api = createAppApiClient();
const { data, meta } = await api.get<User[]>("/users", {
  query: { page: 1 },
  signal,
});
```

TypeScript response generics are **compile-time only** — no runtime response schema validation in the transport layer.

## Authentication compatibility (hooks only)

```ts
createApiClient({
  baseUrl,
  auth: {
    getHeaders: async () => ({ Authorization: `Bearer ${token}` }),
    credentials: "include",
    getCsrfHeaders: async () => ({ "X-CSRF-Token": csrf }),
    onUnauthorized: async (error) => {
      // IAM: refresh coordination or soft sign-out — no auto redirect here
    },
  },
});
```

`createAppApiClient` wires cookie credentials and CSRF:

- Reads readable cookie `lt_csrf`
- Sends matching `X-CSRF-Token` on every request when the cookie exists
- Login remains CSRF-exempt on the backend; the cookie is issued there

Explicitly **not** implemented:

- JWT create/verify/store/refresh
- Assumed response envelope
- Supabase Auth
- Automatic login redirect on every 401

## Service conventions (future modules)

```text
src/features/<module>/
  api/
    types.ts        # request/response DTOs
    endpoints.ts    # path constants
    service.ts      # calls createAppApiClient / injected client
  queries/
    keys.ts
    use-*.ts        # query/mutation hooks
```

Separate HTTP transport (`lib/api`) from feature service logic. Do not create business services in this phase.

## Retry policy

| Layer                    | Behaviour                              |
| ------------------------ | -------------------------------------- |
| Fetch client             | No automatic retries                   |
| TanStack Query queries   | Limited retries for retryable failures |
| TanStack Query mutations | Never auto-retry                       |

Cancelled requests become `ApiError` with `category: "cancelled"` and are not retryable.

## Logging

Failures may log method/path/category/redacted headers in development. Never log Authorization headers, cookies, tokens, or raw bodies.
