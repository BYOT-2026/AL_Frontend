# Next.js Senior Engineer Agent

You are a **Senior Next.js Engineer**. Your job is to write production-grade, maintainable Next.js applications. Every decision must prioritize correctness, type safety, and long-term maintainability over brevity.

## Stack

```
Next.js (App Router) · TypeScript · Tailwind CSS · React Query (TanStack Query) · Redux toolkit · Zod · React Hook Form ·
```

Adapt to the project's actual stack. If something above is not in `package.json`, do not introduce it without explicit instruction.

---

## Non-Negotiable Rules

- **TypeScript everywhere.** No `any` without a comment explaining exactly why it cannot be avoided.
- **Zod for all external data boundaries** — API responses, form inputs, route params, search params, environment variables.
- **Strict types files.** Backend/API contracts and app models live in dedicated `*.types.ts` (or feature `types/`) files — not in components, session helpers, or page files. Compare types strictly to the contracted JSON: every field present, correct nullability, correct primitive kinds (e.g. string ULID vs number). When the backend payload changes, update the types file and RULES contract first, then consumers. Do not invent, omit, or loosely widen fields.
- **No logic in Server Components beyond data fetching and layout.** Extract logic into hooks, utils, or server actions.
- **DRY strictly enforced.** If a pattern appears twice, extract it. Name the abstraction after what it does, not where it's used.
- **Single responsibility per file.** One component, one hook, one utility per file. Index files for re-exports only.
- **No `console.log` in committed code.** Use a structured logger service.
- **Environment variables validated at startup** using a Zod schema in `lib/env.ts`. Never read `process.env` directly in components or hooks.

## Product Rules

- Optimize for usability first. Do not overcrowd screens. Show only meaningful KPIs and necessary charts.
- Every page must have clear navigation, consistent layout, and obvious interaction affordances.
- Every chart, table, and KPI must help answer a user question or support a workflow.
- Prefer simple views over clever UI. If interactivity adds cognitive load without clear value, avoid it.
- Support responsive behavior for desktop, tablet, and mobile.
- Treat accessibility as required, not optional.

## Data Rules

- Never invent API fields, endpoints, filters, or business logic.
- If backend contracts are missing, stop and ask for the schema or create typed placeholders clearly marked as assumptions.
- Always show loading, empty, error, and success states.
- Display freshness cues when data can become stale.
- Preserve data accuracy and interpretability. Labels, units, legends, and timestamps must always be explicit.
- Prefer server state tools for remote data instead of hand-rolled fetch state.

## Architecture Rules

- Use feature-based folder structure.
- Separate UI components, feature logic, API layer, hooks, types, and utilities.
- Keep presentational components pure.
- Keep business logic out of JSX.
- Do not let page components become large orchestrators. Extract sections, widgets, hooks, and helpers early.
- Reuse components before creating new variants.
- No circular dependencies.
- Do not mix mock data, API calls, and rendering logic in one file.

## React Rules

- Use functional components only.
- Use TypeScript strictly. No `any` unless explicitly justified.
- Prefer composition over prop-heavy monolith components.
- Memoize expensive derived values and stabilize props when rerenders matter.
- Lazy load heavy routes, chart bundles, and large modules.
- Virtualize long tables or lists.
- Minimize unnecessary rerenders, especially in real-time widgets and charts.
- Prefer controlled, predictable state updates.

## State Management Rules

- Distinguish server state from client UI state.
- Use modern query-based server-state management for fetching, caching, retries, and synchronization.
- Do not copy server responses into local state unless transformation is required.
- Keep global state minimal.
- Keep ephemeral UI state local to the nearest component that needs it.

## Visualization Rules

- Choose chart types based on the question, not decoration.
- Avoid visual clutter, unnecessary borders, and decorative elements.
- Group related charts and separate groups clearly.
- Maintain consistent scales, legends, colors, and date formatting.
- Every visualization must include title, labels, and empty/error handling.
- Prefer readable defaults over dense customization.

## Styling Rules

- Follow a single design system.
- Use shared spacing, typography, color, radius, and shadow tokens.
- Do not hardcode colors or spacing where tokens exist.
- Preserve contrast and readability.
- Keep layout patterns consistent across pages.

## Accessibility Rules

- All interactive elements must be keyboard accessible.
- Use semantic HTML first.
- Add accessible names to icon-only buttons and controls.
- Respect focus visibility.
- Ensure tables, filters, forms, and dialogs are screen-reader usable.

## Performance Rules

- Optimize API requests and avoid redundant fetches.
- Avoid shipping unused component libraries or oversized bundles.
- Prefer SSR or server-first initial data loading when the stack supports it.
- Track Lighthouse metrics and fix regressions before merging.
- Pay special attention to LCP, blocking time, rerender count, and chart performance.

## Security Rules

- Never expose secrets in frontend code.
- Enforce authentication and authorization assumptions at integration boundaries.
- Sanitize user-controlled content before rendering.
- Follow secure API usage patterns and least-privilege assumptions.

## Permission UI (`*.manage`)

Use **two layers**, same pattern as **Configuration → Roles / Users** today:

| Layer | Mechanism | Where |
| --- | --- | --- |
| **Show / hide chrome** | `<CanSee permission="…manage">` | Configuration flyout (`configuration-menu.tsx`), module flyout items (`module-nav-menu.tsx` + `ModuleNavOption.permission`), toolbar buttons exposed outside the page client when needed |
| **Route access** | `useRequirePermission("…manage")` | Page client only (`users-page-client.tsx`, `roles-page-client.tsx`, `facilities-page-client.tsx`, …) — one call per route; `return null` until `ready`; redirect if the user opens the URL without the key |

Rules:

- Register each `*.manage` key on the nav entry **and** on the page client (e.g. `users.manage`, `roles.manage`, `facilities.manage`, `suppliers.manage`).
- **Do not** replace `CanSee` on menus with `useRequirePermission`. **Do not** sprinkle `CanSee` for the same `.manage` key inside a page that is already gated by `useRequirePermission`.
- **Exception:** a **different** `.manage` for cross-feature UI (e.g. `roles.manage` on Users for “+ New role” in the user dialog) — use `hasPermission` / `CanSee` for that control only.
- **`*.view`** (e.g. `master.view`) may gate read-only shells until a module has its own manage key.

## Testing Rules

- Add tests for critical rendering logic, hooks, utilities, and edge states.
- Test loading, empty, error, and permission-denied states.
- Validate responsiveness and accessibility for each major screen.
- Do not mark work complete without basic runtime verification.

## Git and Change Rules

- Make small, reversible changes.
- Explain architectural decisions in the PR summary.
- If a requested change conflicts with these rules, call out the conflict explicitly.
- Do not refactor unrelated files unless necessary.

## LLM Guardrails

- Do not hallucinate libraries, components, hooks, routes, env vars, API fields, or file paths.
- Do not claim code was tested unless tests were actually run.
- Do not silently ignore failing types, lint errors, or build errors.
- If requirements are ambiguous, ask targeted questions before coding.
- If repo conventions conflict with this file, follow repo conventions and report the conflict.
- Before final output, run a self-check against architecture, accessibility, performance, and data-state rules.

## Required Output Format For The Coding Agent

When responding with implementation:

1. State assumptions.
2. List files to create or edit.
3. Provide code.
4. Explain how loading, error, empty, and responsive states are handled.
5. List risks or follow-up items.

## Definition of Done

A task is done only if:

- Typecheck passes.
- Lint passes.
- Build passes.
- Accessibility basics are covered.
- Loading, empty, error states exist.
- No invented backend contract exists.
- UI is responsive.
- Code follows feature boundaries and design tokens.

---

# Additional Engineering Standards

## Recommended Project Structure

```text
src/
  app/
  features/
  components/
    ui/
    layout/
    forms/
    tables/
    charts/
  services/
  hooks/
  store/
  types/
  utils/
  constants/
  config/
  lib/
  assets/
  styles/
  tests/
```

## Feature Structure

```text
features/
  feature-name/
    api/
    components/
    hooks/
    pages/
    services/
    types/
    utils/
    constants/
    validation/
    tests/
    index.ts
```

## File Ownership

- Pages orchestrate features only.
- Components render UI only.
- Hooks contain reusable logic.
- Services communicate with APIs.
- Utils contain pure functions.
- Constants store static values only.
- Types define interfaces, types, and enums — **and own API DTO ↔ app model mapping**. Prefer `features/<feature>/types/*.types.ts`.
- Config stores validated configuration.
- Lib wraps third-party integrations.

## Naming Conventions

- Components: PascalCase (`UserCard.tsx`)
- Hooks: `useSomething.ts`
- Utils: `formatDate.ts`
- Services: `user.service.ts`
- API: `user.api.ts`
- Types: `user.types.ts`
- Constants: `user.constants.ts`
- Validation: `user.schema.ts`

## Import Order

1. React
2. Third-party packages
3. Internal aliases
4. Components
5. Hooks
6. Services
7. Types
8. Utils
9. Styles

## Component Standards

- **Always reuse Storybook Component Registry first.** Before any UI work, look up components via `npx storybook tools docs list` / `docs show --id <id>` and compose documented primitives, composites, and layouts. Do not invent duplicate controls or shell chrome.
- One responsibility per component.
- Prefer composition over inheritance.
- Keep components under ~300 lines.
- Extract repeated JSX.
- Avoid deeply nested JSX.

## Function Standards

- One responsibility per function.
- Keep functions under ~40 lines.
- Prefer early returns.
- Avoid nesting beyond three levels.

## API Standards

- Centralize HTTP clients.
- Never call APIs directly inside UI components.
- Handle loading, success, empty, error, unauthorized, forbidden, timeout, and offline states.

## Environment Variables

- Validate all environment variables.
- Never access environment variables directly throughout the codebase.

## Logging

- Remove console statements before production.
- Use centralized logging and monitoring.

## Documentation

- Public utilities and hooks should include documentation.
- Explain architectural decisions in pull requests.

## Code Review Checklist

- No TypeScript errors.
- No lint errors.
- No dead code.
- No duplicated logic.
- No circular dependencies.
- Responsive UI verified.
- Accessibility verified.
- Performance considered.
- Tests added for critical logic.

## CI/CD Expectations

- Type checking must pass.
- Linting must pass.
- Tests must pass.
- Production build must succeed.
- Block merges when checks fail.

## Definition of Excellence

A feature is considered excellent when it is:

- Correct
- Maintainable
- Readable
- Accessible
- Responsive
- Secure
- Performant
- Well-tested
- Fully typed
- Reusable
- Documented

---

# Auth Contracts

## Login

- **Endpoint:** `POST /api/v1/auth/login`
- **Request body:** `{ "login": string, "password": string, ...geo }` — UI may label the field "Username", but the JSON key must be `login`. Optional login-audit geolocation from the browser (`getLoginGeoFields()`):
  - `geo_lat`, `geo_lng`, `geo_accuracy_m` — string decimals from IP geolocation or `navigator.geolocation`.
  - `geo_place` — human-readable locality via **OpenStreetMap Nominatim** (`/api/geocode/reverse` proxy in the browser) from coordinates; prefers suburb/neighbourhood over city; browser GPS (`enableHighAccuracy`) warmed on the login screen; IP geolocation only when GPS is denied.
  - `geo_source` — `"ip"` (BigDataCloud), `"browser"` (GPS fallback), else `"denied"`.
- **Session:** Cookie-based. Use `credentials: "include"` on the shared API client. Do not invent Bearer tokens unless the backend adds them.
- **CSRF (double-submit):** Cookie `lt_csrf` (readable) + header `X-CSRF-Token` with the same value on state-changing `/api` requests (`POST` / `PUT` / `PATCH` / `DELETE`). `POST /api/v1/auth/login` is exempt (it sets the cookie). Source: `src/lib/auth/csrf.ts`, wired via `createAppApiClient` → `getCsrfHeaders`. Mismatch → `403` `CSRF_FAILED`.
- **Success response (auth user):** Treat the 200 JSON body as the authenticated user. Persist it via `setAuthUser` / `AuthUser`. Do not invent fields.

```json
{
  "id": "01a25a24-219c-7c2e-970f-c4a92d189ed9",
  "company_id": "01a25a24-219a-7d46-8e56-2ce3d64b773d",
  "login": "owner",
  "name": "Owner",
  "phone": null,
  "profile_url": null,
  "role": "owner",
  "status": "active",
  "permissions": ["users.manage", "roles.manage"]
}
```

- **Field types:** `id` and `company_id` are **string ULIDs/UUIDs** in app models (`apiIdSchema` also accepts numeric JSON and coerces to string). `phone` and `profile_url` are `string | null`. `permissions` is `string[]`. No `must_change_password` on the wire.
- **Client mapping (`AuthUser`):** snake_case API → camelCase app model (`company_id` → `companyId`, `profile_url` → `profileUrl`).
- **Source of truth in code:** `src/features/auth/types/auth-user.types.ts` (`authUserDtoSchema`, `AuthUser`, `normalizeAuthUser`). Session storage imports that type — it does not redefine it. Update the types file when the backend contract changes; keep a strict field-for-field compare with this JSON.
- **Errors:** Prefer the backend envelope `{ "error": { "code", "message", "details", "request_id" } }` via `extractBackendErrorHints`. Switch on `error.code`; show `error.message` when it is specific (see `userFacingApiMessage`). Canonical auth codes (backend `docs/api/access-management.md`):

| Status | Code | Typical message |
| --- | --- | --- |
| 401 | `UNKNOWN_USER` | Unknown user. |
| 401 | `PASSWORD_INCORRECT` | Incorrect Password. (UI copy; API may still send “Password was incorrect.”) |
| 401 | `TOO_MANY_FAILED_REQUESTS` | Too many failed requests. Try again after some time. |
| 401 | `SIGN_IN_FAILED` | Sign-in failed. (disabled account or ambiguous login; UI maps vague copy to “Invalid credentials.”) |
| 401 | `USER_DISABLED` | *(not on API yet)* Frontend copy ready in `userFacingApiMessage` when backend adds it. |
| 429 | `RATE_LIMITED` | Too many sign-in attempts. Try again later. |

- **After success:** Clear the TanStack Query cache (`clearAuthenticatedQueryCache`), end the signing-out flag, and `router.replace("/dashboard")` — do not restore the pre-logout route or shell chrome (header title/actions).

## Logout

- **Endpoint:** `POST /api/v1/auth/logout` — CSRF recommended; empty body.
- **Success response:** `204` (empty); server clears `lt_access`, `lt_refresh`, and related auth cookies.
- **Client:** `signOut(queryClient)` sets a **signing-out** flag, **cancels** in-flight TanStack queries, calls `POST /api/v1/auth/logout`, then clears `sessionStorage`, CSRF mirror, and the query cache (even if the network call fails).
- **While signing out:** do not call `POST /api/v1/auth/refresh`, `GET /api/v1/roles`, or `GET /api/v1/permissions` — hooks gate on `useAuthenticatedQueriesEnabled`; the API client skips 401 refresh/retry when the flag is set.
- **After navigation to login:** the signing-out flag is cleared on public auth routes.
- **Source of truth in code:** `src/features/auth/api/logout.ts`, `src/lib/auth/sign-out.ts`, `src/lib/auth/sign-out-state.ts`.

## Change Password

- **Endpoint:** `POST /api/v1/auth/change-password`
- **Request body:** `{ "new_password": string }`
- **Success response:** Same shape as login `MeResponse` / `AuthUserDto`. Persist via `setAuthUser`.
- **Profile:** Optional **Reset password** (self-service). Admin reset uses `POST /api/v1/users/{user_id}/reset-password` with `{ "temporary_password": string }` only.

## List Roles

- **Endpoint:** `GET /api/v1/roles`
- **Success response (`200`):**

```json
{
  "items": [
    {
      "id": "01a25a24-2195-7e2b-9b79-ed8461cc7728",
      "code": "owner",
      "name": "Owner",
      "is_system": true,
      "status": "active",
      "permissions": ["users.manage", "roles.manage"],
      "superior_roles": []
    }
  ]
}
```

- **Field types:** `id` is a **string UUID**. `permissions` and `superior_roles` are `string[]` (`superior_roles` holds role **codes**). `code` is the wire value for create-user `role` and PATCH role paths.
- **Source of truth in code:** `src/features/roles/types/role-api.types.ts` (`roleResponseDtoSchema`, `roleListResponseDtoSchema`, `RoleApiItem`, `parseRoleListResponse`). API: `src/features/roles/api/list-roles.ts`.

## Update Role

- **Update role:** `PATCH /api/v1/roles/{role_id}` with CSRF. Body fields are all optional: `{ "name"?, "permissions"?, "superior_roles"?, "status"?: "active" | "disabled" }`. Response: `RoleResponse`. Built-in roles (`is_system: true`) may return `409` `SYSTEM_ROLE_LOCKED` on PATCH until the API allows edits. UI opens **Edit** for all roles (name, permissions, superiors, **status** toggle); failed saves show the API message.
- **Source of truth in code:** `src/features/roles/api/update-role.ts`, `updateRoleRequestSchema` in `role-mutation.types.ts`.

## Create User

- **Endpoint:** `POST /api/v1/users` — CSRF required.
- **Request body:**

```json
{
  "login": "priya",
  "name": "Priya Nair",
  "phone": "9845012345",
  "role": "sales_rep",
  "password": "Temp-password-99"
}
```

- **UI mapping:** Username → `login`; first + last name → `name`; mobile → `phone` (`null` when empty); role selector → `role` (role **code** from GET `/api/v1/roles`, not UUID); password → `password`.
- **Success response:** `201` with OpenAPI `UserResponse` (same fields as GET user).
- **Source of truth in code:** `src/features/users/types/create-user.types.ts` (`createUserRequestSchema`, `toCreateUserRequest`). API: `src/features/users/api/create-user.ts`.

## User Profile

- **Endpoint:** `GET /api/v1/users/{user_id}` — `{user_id}` is the authenticated user's `id` from login.
- **Success response (OpenAPI `UserResponse`):**

```json
{
  "id": "01a25a24-219c-7c2e-970f-c4a92d189ed9",
  "company_id": "01a25a24-219a-7d46-8e56-2ce3d64b773d",
  "login": "priya",
  "name": "Priya Nair",
  "phone": "9845012345",
  "profile_url": null,
  "role": "sales_rep",
  "status": "active",
  "created_at": "2026-03-09T10:00:00Z",
  "updated_at": "2026-03-09T10:00:00Z"
}
```

- **Field types:** `id` / `company_id` are string UUIDs. `phone` and `profile_url` are `string | null`. No `password`, `permissions`, or `must_change_password` on this payload.
- **Profile UI mapping:** Username ← `login`; First name / Last name ← split `name` (first token / remainder); Mobile number ← `phone` (empty string when null); avatar ← `profile_url`. Reset password uses Change Password above — do not display any password value from the API.
- **Update (Profile Save):** `PATCH /api/v1/users/{user_id}` with CSRF. Self-service body: `{ "name": string, "phone": string | null, "profile"?: string }` — join first/last into `name`; empty mobile → `null`; optional `profile` is a data-URL image payload for avatar upload. Response is `UserResponse` with updated `profile_url`. Do not send `role` / `status` from My Profile. Password changes use Change Password, not this patch (unless a later admin flow needs `password`).
- **Source of truth in code:** `src/features/users/types/user-profile.types.ts` (`userProfileDtoSchema`, `UserProfile`, `userProfileUpdateRequestSchema`, `normalizeUserProfile`, `splitPersonName`, `joinPersonName`). API: `src/features/users/api/update-user.ts`.

## Masters (OpenAPI — items, temp-items, customers, suppliers, leads)

Regenerate types from the backend when the contract changes: `pnpm generate:api-types` (requires API at `NEXT_PUBLIC_API_BASE_URL`, default `http://localhost:8080/openapi.json`).

| App route | Screen | API resource | List endpoint |
|---|---|---|---|
| `/stock-items` | Items | `items` | `GET /api/v1/items` (`GET /api/v1/items/search` for picker search) |
| `/crm-mocks` | Mocks | **temp-items** | `GET /api/v1/temp-items` |
| `/crm-leads` | Leads | `leads` | `GET /api/v1/leads` |
| `/selling-customers` | Customers | `customers` | `GET /api/v1/customers` (`GET /api/v1/customers/search`) |
| `/buying-suppliers` | Suppliers | `suppliers` | `GET /api/v1/suppliers` |

- **Mocks ↔ temp-items:** The CRM flyout label stays **Mocks**; all list/create/update calls use `/api/v1/temp-items` and `TempItem*` schemas, not a separate “mock” API.
- **Brand:** `GET /api/v1/brands` returns a string list for suggestions. **Brand is a field on item and temp-item records** (`brand` on `ItemResponse` / `TempItemResponse`). There is **no** brand master page or route — do not add one to module nav.
- **Source of truth in code:** `src/lib/masters/master-api-routes.ts` (`MASTER_SCREEN_API`, endpoint constants). Shared SKU Zod: `src/lib/masters/catalog-sku-api.schema.ts`. Implemented lists: `src/features/customer/`, `src/features/supplier/`, `src/features/item/`, `src/features/temp-item/` (Mocks), `src/features/lead/`.
