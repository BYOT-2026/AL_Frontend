# Error Handling Architecture

## Classification

| Category         | Typical source                       |
| ---------------- | ------------------------------------ |
| `network`        | Offline / DNS / TypeError from fetch |
| `timeout`        | Client timeout AbortSignal           |
| `cancelled`      | User/navigation abort                |
| `validation`     | HTTP 400 / 422                       |
| `authentication` | HTTP 401                             |
| `authorization`  | HTTP 403                             |
| `not_found`      | HTTP 404                             |
| `conflict`       | HTTP 409                             |
| `rate_limit`     | HTTP 429                             |
| `server`         | HTTP 5xx                             |
| `unexpected`     | Everything else                      |

Normalized shape: `ApiError` / `NormalizedApiError` in `src/lib/api/errors.ts`.

Fields: `category`, `message`, `status?`, `code?`, `fieldErrors?`, `requestId?`, `retryable`, `cause?`.

Backend envelope is **not** assumed. `extractBackendErrorHints` tolerates common shapes (`message`, `code`, `fieldErrors`, `errors`, `requestId`, …) and can be extended during IAM.

## HTTP status conventions (generic)

| Status | Handling                                                                       |
| ------ | ------------------------------------------------------------------------------ |
| 400    | Validation / bad request — show field or form errors                           |
| 401    | Auth error — invoke `onUnauthorized` hook only; **no** auto login redirect yet |
| 403    | Authorization — ErrorState / inline; no retry                                  |
| 404    | Not found — Empty/Error presentation                                           |
| 409    | Conflict — form/toast with specific message                                    |
| 422    | Validation failure — map `fieldErrors`                                         |
| 429    | Rate limit — retryable with backoff at Query layer                             |
| 5xx    | Server — ErrorState + optional retry                                           |

Do not terminate sessions or refresh tokens automatically in this phase.

## Presentation matrix

| Situation                    | Prefer                                |
| ---------------------------- | ------------------------------------- |
| Field validation             | Inline via `FormField` error          |
| Multiple field / cross-field | Inline + optional form alert          |
| Mutation failure (non-form)  | Toast **or** inline banner — not both |
| Page/query failure           | `ErrorState` + Retry                  |
| Empty successful list        | `EmptyState`                          |
| Pending query                | `LoadingState` / skeletons            |
| Render crash                 | Route `error.tsx` boundary            |
| Destructive confirm          | `ConfirmationDialog`                  |

Avoid toast-only feedback for form validation.

## Logging

Use `safeDevLog` / `redactHeaders` / `redactRecord`. Never log passwords, tokens, Authorization, cookies, or unfiltered payloads. No external APM in this phase.
