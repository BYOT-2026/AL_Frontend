# Testing Conventions

## Layout

- Colocate `*.test.ts(x)` next to units (`src/lib/...`, `src/config/...`).
- Mock `fetch` with Vitest — no live backend.
- Preserve existing registry, interaction, and a11y suites.

## Coverage added this phase

| Area         | Focus                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------- |
| API client   | JSON, empty, HTTP/non-JSON errors, network, timeout, cancel, query/headers/FormData               |
| Query client | Defaults, retry restrictions, isolation, invalidation, cancellation                               |
| Forms        | Required/cross-field validation, submit, pending, duplicate prevention, server/form errors, reset |
| Errors       | Classification, normalization, status mapping, redaction                                          |
| Env          | Valid/missing/invalid URL, production localhost rejection, public boundary                        |

## Storybook

Infrastructure stories stay offline (local promises / fixtures). Network behaviour is asserted in Vitest, not Storybook, until MSW is intentionally adopted.
