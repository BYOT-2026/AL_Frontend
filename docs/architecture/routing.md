# Routing Conventions

## Principles

- Use the Next.js App Router exclusively.
- Prefer **explicit feature-based route segments** for future application modules.
- Do **not** implement business routes in the foundation stages.
- Colocate loading/error UI with the route segment that owns the boundary.

## Route groups

Use parentheses for organizational groups that do not affect the URL:

| Group          | Purpose                                       |
| -------------- | --------------------------------------------- |
| `(marketing)`  | Public/marketing surfaces (future)            |
| `(app)`        | Authenticated application shell (future)      |
| `(foundation)` | Optional internal demos (avoid unless needed) |

Example (future, not implemented):

```text
src/app/(app)/layout.tsx          # application shell layout
src/app/(app)/buying/...
src/app/(app)/selling/...
src/app/(app)/stock/...
src/app/(app)/crm/...
```

## Nested layouts

- `app/layout.tsx` — root providers, fonts (Stage 02), global CSS, theme.
- Feature layout — shell chrome (header/sidebar slots) for `(app)`.
- Segment layout — module-level chrome only when the module needs shared UI.

Keep layout components generic. Pass navigation and titles via props/slots. Do not hard-code business destinations inside layout primitives.

## Dynamic routes

| Pattern                   | Use                                                           |
| ------------------------- | ------------------------------------------------------------- |
| `[id]`                    | Record detail                                                 |
| `[module]/[sub]`          | Only if a genuine catch-all module router is required         |
| Parallel routes (`@slot`) | Intercepted modals (e.g. master create) — document before use |
| Intercepting `(.)` routes | Modal overlays that preserve the underlying page              |

## Boundaries

| File            | Role                                |
| --------------- | ----------------------------------- |
| `loading.tsx`   | Instant loading UI for the segment  |
| `error.tsx`     | Client error boundary with recovery |
| `not-found.tsx` | Missing resource UI                 |

Foundation currently provides root-level `loading.tsx`, `error.tsx`, and `not-found.tsx`.

## Navigation conventions (future)

- Use `next/link` for internal navigation.
- Derive active states from pathname segments.
- Keep nav configuration data outside layout primitives (config object / props).
- Do not embed auth or RBAC checks inside reusable layout components.
