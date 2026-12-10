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

## Module tests (AGENTS.md §10)

Vitest covers implemented modules. Each list screen component has loading, empty, error, and success cases where the UI exposes them.

| Module           | Unit (`model/`, `lib/`)                          | Component / hook                |
| ---------------- | ------------------------------------------------ | ------------------------------- |
| Auth             | geo, session, routes, login request, auth errors | `LoginScreen`                   |
| Roles            | filter, Zod, create API                          | `RolesScreen`                   |
| Users            | filter, status, create/profile types             | `UsersScreen`                   |
| Profile          | image, password strength                         | —                               |
| Dashboard        | configuration + module nav                       | `CanSee` (permission gates)     |
| Customer         | mappers, status                                  | `CustomersScreen`               |
| Supplier         | name uniqueness                                  | `SuppliersScreen`               |
| Masters          | —                                                | `MasterListPlaceholderScreen`   |
| Configuration    | —                                                | `ConfigurationSettingsScreen` |

AGENTS.md §10 Playwright journeys (quotation, GRN, stock, returns, and full IAM browser checks) are **not** in this repo yet — use Vitest + Storybook until e2e is added deliberately.

## Storybook

Infrastructure stories stay offline (local promises / fixtures). Network behaviour is asserted in Vitest, not Storybook, until MSW is intentionally adopted.
